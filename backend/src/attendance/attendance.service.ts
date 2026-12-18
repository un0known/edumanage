import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { SaveAttendanceDto } from './dto/attendance.dto.js';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  // Makes sure the batch exists AND belongs to the caller's institute
  private async checkBatch(instituteId: string, batchId: string) {
    const batch = await this.prisma.batch.findFirst({
      where: { id: batchId, instituteId },
      select: { id: true },
    });
    if (!batch) throw new NotFoundException('Batch not found');
  }

  // Turns "2026-12-18" into a Date, and rejects impossible dates like 2026-13-45
  private toDate(date: string) {
    const day = new Date(date);
    if (Number.isNaN(day.getTime())) throw new BadRequestException('Invalid date');
    return day;
  }

  // The "sheet": every enrolled student with their mark for the chosen day
  async getSheet(instituteId: string, batchId: string, date: string) {
    await this.checkBatch(instituteId, batchId);
    const day = this.toDate(date);

    // 1) Students enrolled in this batch
    const enrolled = await this.prisma.batchStudent.findMany({
      where: { batchId },
      select: { student: { select: { id: true, name: true, email: true } } },
      orderBy: { student: { name: 'asc' } },
    });

    // 2) Marks already saved for this day
    const marks = await this.prisma.attendance.findMany({
      where: { batchId, date: day },
      select: { studentId: true, status: true },
    });
    const markByStudent = new Map(marks.map((m) => [m.studentId, m.status]));

    // 3) All-time totals per student, used for the overall percentage
    const grouped = await this.prisma.attendance.groupBy({
      by: ['studentId', 'status'],
      where: { batchId },
      _count: { _all: true },
    });
    const totals = new Map<string, { attended: number; total: number }>();
    for (const row of grouped) {
      const entry = totals.get(row.studentId) ?? { attended: 0, total: 0 };
      entry.total += row._count._all;
      if (row.status !== 'ABSENT') entry.attended += row._count._all; // late counts as attended
      totals.set(row.studentId, entry);
    }

    return enrolled.map(({ student }) => {
      const t = totals.get(student.id);
      return {
        studentId: student.id,
        name: student.name,
        email: student.email,
        status: markByStudent.get(student.id) ?? null, // null = not marked yet
        attendancePercentage: t ? Math.round((t.attended / t.total) * 100) : null,
      };
    });
  }

  // Saves many marks at once. Existing marks for that day are updated.
  async save(instituteId: string, dto: SaveAttendanceDto) {
    await this.checkBatch(instituteId, dto.batchId);
    const day = this.toDate(dto.date);

    // If a student appears twice in the request, the last mark wins
    const latest = new Map(dto.records.map((r) => [r.studentId, r.status]));
    const studentIds = [...latest.keys()];

    // Every student must really be enrolled in this batch
    const enrolled = await this.prisma.batchStudent.count({
      where: { batchId: dto.batchId, studentId: { in: studentIds } },
    });
    if (enrolled !== studentIds.length) {
      throw new BadRequestException('Some students are not in this batch');
    }

    // upsert = update the mark if it exists, otherwise create it.
    // The transaction makes it all-or-nothing.
    await this.prisma.$transaction(
      studentIds.map((studentId) =>
        this.prisma.attendance.upsert({
          where: { batchId_studentId_date: { batchId: dto.batchId, studentId, date: day } },
          create: { instituteId, batchId: dto.batchId, studentId, date: day, status: latest.get(studentId)! },
          update: { status: latest.get(studentId)! },
        }),
      ),
    );
    return { saved: studentIds.length };
  }
}