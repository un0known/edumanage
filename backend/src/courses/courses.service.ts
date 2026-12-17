import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';

const isDuplicate = (error: unknown) => (error as { code?: string }).code === 'P2002';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) { }

  findAll(instituteId: string) {
    return this.prisma.course.findMany({
      where: { instituteId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(instituteId: string, dto: CreateCourseDto) {
    try {
      return await this.prisma.course.create({ data: { instituteId, ...dto } });
    } catch (error) {
      if (isDuplicate(error)) throw new ConflictException('Course code already exists');
      throw error;
    }
  }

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