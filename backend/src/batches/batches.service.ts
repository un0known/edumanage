import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBatchDto } from './dto/create-batch.dto.js';
import { UpdateBatchDto } from './dto/update-batch.dto.js';

const INCLUDE = {
  course: { select: { id: true, name: true, code: true } },
  teacher: { select: { id: true, name: true } },
  _count: { select: { students: true } },
} as const;

@Injectable()
export class BatchesService {
  constructor(private readonly prisma: PrismaService) {}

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

  findAll(instituteId: string) {
    return this.prisma.batch.findMany({
      where: { instituteId },
      include: INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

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

  async remove(instituteId: string, id: string) {
    const { count } = await this.prisma.batch.deleteMany({ where: { id, instituteId } });
    if (count === 0) throw new NotFoundException('Batch not found');
    return { deleted: true };
  }
}