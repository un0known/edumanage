import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';

// Identify Prisma unique-constraint violations so duplicate course codes return a clear conflict.
const isDuplicate = (error: unknown) => (error as { code?: string }).code === 'P2002';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) { }

  // List institute courses with batch, teacher, and unique student counts.
  async findAll(instituteId: string) {
    // Load each course together with the minimal batch info we need:
    // the batch teacher and the ids of the students enrolled in it.
    const courses = await this.prisma.course.findMany({
      where: { instituteId },
      orderBy: { createdAt: 'desc' },
      include: {
        batches: {
          select: {
            teacher: { select: { id: true, name: true } },
            students: { select: { studentId: true } },
          },
        },
      },
    });

    // Turn the raw batch data into simple numbers for the frontend.
    return courses.map(({ batches, ...course }) => {
      const teachers = new Map<string, { id: string; name: string }>(); // unique teachers
      const studentIds = new Set<string>(); // unique students

      for (const batch of batches) {
        if (batch.teacher) teachers.set(batch.teacher.id, batch.teacher);
        for (const row of batch.students) studentIds.add(row.studentId);
      }

      return {
        ...course,                          // all the normal course fields
        batchCount: batches.length,         // how many batches this course has
        studentCount: studentIds.size,      // how many different students
        teachers: [...teachers.values()],   // who teaches it
      };
    });
  }

  // Create a course under the current institute and reject duplicate course codes.
  async create(instituteId: string, dto: CreateCourseDto) {
    try {
      return await this.prisma.course.create({ data: { instituteId, ...dto } });
    } catch (error) {
      if (isDuplicate(error)) throw new ConflictException('Course code already exists');
      throw error;
    }
  }

  // Update only a course that belongs to the current institute.
  async update(instituteId: string, id: string, dto: UpdateCourseDto) {
    try {
      const { count } = await this.prisma.course.updateMany({
        where: { id, instituteId },
        data: dto,
      });
      if (count === 0) throw new NotFoundException('Course not found');
    } catch (error) {
      if (isDuplicate(error)) throw new ConflictException('Course code already exists');
      throw error;
    }
    return this.prisma.course.findUniqueOrThrow({ where: { id } });
  }

  // Delete an institute course only if it has no dependent batches.
  async remove(instituteId: string, id: string) {
    try {
      const { count } = await this.prisma.course.deleteMany({ where: { id, instituteId } });
      if (count === 0) throw new NotFoundException('Course not found');
      return { deleted: true };
    } catch (error) {
      if ((error as { code?: string }).code === 'P2003') {
        throw new ConflictException('This course still has batches. Delete them first.');
      }
      throw error;
    }
  }
}