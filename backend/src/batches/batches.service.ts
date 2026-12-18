import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBatchDto } from './dto/create-batch.dto.js';
import { UpdateBatchDto } from './dto/update-batch.dto.js';
import { EnrollStudentsDto } from './dto/enroll-students.dto.js';

// Include the related course, teacher, and enrolled-student count in batch responses.
const INCLUDE = {
  course: { select: { id: true, name: true, code: true } },
  teacher: { select: { id: true, name: true } },
  _count: { select: { students: true } },
} as const;

@Injectable()
export class BatchesService {
  constructor(private readonly prisma: PrismaService) { }

  // Validate course and teacher references against the current institute before writing.
  private async checkRefs(instituteId: string, courseId?: string, teacherId?: string | null) {
    if (courseId) {
      const course = await this.prisma.course.findFirst({ where: { id: courseId, instituteId }, select: { id: true } });
      if (!course) throw new BadRequestException('Course not found');
    }
    if (teacherId) {
      const teacher = await this.prisma.user.findFirst({ where: { id: teacherId, instituteId, role: 'TEACHER' }, select: { id: true } });
      if (!teacher) throw new BadRequestException('Teacher not found');
    }
  }

  // Find all batches for an institute, ordered by creation date descending
  findAll(instituteId: string) {
    return this.prisma.batch.findMany({
      where: { instituteId },
      include: INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  // Create a batch after validating its references and date range.
  async create(instituteId: string, dto: CreateBatchDto) {
    await this.checkRefs(instituteId, dto.courseId, dto.teacherId);
    if (new Date(dto.endDate) < new Date(dto.startDate)) {
      throw new BadRequestException('End date cannot be before start date');
    }
    return this.prisma.batch.create({
      data: {
        instituteId,
        name: dto.name,
        courseId: dto.courseId,
        teacherId: dto.teacherId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        startTime: dto.startTime,
        endTime: dto.endTime,
        maxStudents: dto.maxStudents,
        days: dto.days,
        status: dto.status,
      },
      include: INCLUDE,
    });
  }

  // Update a batch. Only the fields present in the DTO will be updated. If a field is not present, it will remain unchanged.
  async update(instituteId: string, id: string, dto: UpdateBatchDto) {
    const existing = await this.prisma.batch.findFirst({ where: { id, instituteId } });
    if (!existing) throw new NotFoundException('Batch not found');

    await this.checkRefs(instituteId, dto.courseId, dto.teacherId);

    const start = dto.startDate ? new Date(dto.startDate) : existing.startDate;
    const end = dto.endDate ? new Date(dto.endDate) : existing.endDate;
    if (end < start) throw new BadRequestException('End date cannot be before start date');

    return this.prisma.batch.update({
      where: { id },
      data: {
        name: dto.name,
        courseId: dto.courseId,
        teacherId: dto.teacherId,
        startDate: dto.startDate ? start : undefined,
        endDate: dto.endDate ? end : undefined,
        startTime: dto.startTime,
        endTime: dto.endTime,
        maxStudents: dto.maxStudents,
        days: dto.days,
        status: dto.status,
      },
      include: INCLUDE,
    });
  }

  // Remove a batch and all its enrollments
  async remove(instituteId: string, id: string) {
    const { count } = await this.prisma.batch.deleteMany({ where: { id, instituteId } });
    if (count === 0) throw new NotFoundException('Batch not found');
    return { deleted: true };
  }

  // Student enrollment operations
  // Load the batch within the institute to ensure it exists and scope every enrollment operation.
  private async getBatch(instituteId: string, id: string) {
    const batch = await this.prisma.batch.findFirst({
      where: { id, instituteId },
      select: { id: true, maxStudents: true },
    });
    if (!batch) throw new NotFoundException('Batch not found');
    return batch;
  }

  // List enrolled students in enrollment order.
  async listStudents(instituteId: string, id: string) {
    await this.getBatch(instituteId, id);
    const rows = await this.prisma.batchStudent.findMany({
      where: { batchId: id },
      select: { student: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((row) => row.student);
  }

  // Enroll only valid, not-yet-added students while enforcing the batch capacity.
  async enroll(instituteId: string, id: string, dto: EnrollStudentsDto) {
    const batch = await this.getBatch(instituteId, id);

    // Count only students that belong to the institute and have the STUDENT role.
    const validCount = await this.prisma.user.count({
      where: { id: { in: dto.studentIds }, instituteId, role: 'STUDENT' },
    });
    if (validCount !== dto.studentIds.length) {
      throw new BadRequestException('Some students were not found');
    }

    // Exclude students who are already enrolled in this batch.
    const existing = await this.prisma.batchStudent.findMany({
      where: { batchId: id, studentId: { in: dto.studentIds } },
      select: { studentId: true },
    });
    const already = new Set(existing.map((row) => row.studentId));
    const newIds = dto.studentIds.filter((studentId) => !already.has(studentId));

    const enrolled = await this.prisma.batchStudent.count({ where: { batchId: id } });
    if (enrolled + newIds.length > batch.maxStudents) {
      const left = Math.max(0, batch.maxStudents - enrolled);
      throw new BadRequestException(`Batch is full. Only ${left} seat(s) left`);
    }

    await this.prisma.batchStudent.createMany({
      data: newIds.map((studentId) => ({ batchId: id, studentId })),
      skipDuplicates: true,
    });
    return { added: newIds.length };
  }

  // Remove an enrolled student from the batch.
  async removeStudent(instituteId: string, id: string, studentId: string) {
    await this.getBatch(instituteId, id);
    const { count } = await this.prisma.batchStudent.deleteMany({
      where: { batchId: id, studentId },
    });
    if (count === 0) throw new NotFoundException('Student is not in this batch');
    return { removed: true };
  }
}