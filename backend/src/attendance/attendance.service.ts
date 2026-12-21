import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { SaveAttendanceDto } from './dto/attendance.dto.js';
import { RedisService } from '../redis/redis.service.js';

@Injectable()
export class AttendanceService {
    // constructor(private readonly prisma: PrismaService) { }
    // RedisService added next to PrismaService
    constructor(
        private readonly prisma: PrismaService,
        private readonly redis: RedisService,
    ) { }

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

    // The note's name in Redis. Includes the institute id,
    // so one institute can never read another institute's note.
    private summaryKey(instituteId: string, isoDate: string) {
        return `attendance-summary:${instituteId}:${isoDate}`;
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
        
        // The saved day shows up in 3 summaries (itself + the next 2 days).
        // Delete those notes so the next request reads fresh numbers.
        const staleKeys = [0, 1, 2].map((n) => {
            const d = new Date(day);
            d.setUTCDate(d.getUTCDate() + n);
            return this.summaryKey(instituteId, d.toISOString().slice(0, 10));
        });
        await this.redis.del(...staleKeys);
        return { saved: studentIds.length };
    }

    // Totals for one day across ALL batches, plus the last 3 days for the small row
    async summary(instituteId: string, date: string) {
        const day = this.toDate(date); // rejects bad dates BEFORE we touch Redis

        // Name of the note. Built from the cleaned-up day ("2026-12-18"),
        // so weird text from the URL can never become a Redis key.
        const cacheKey = this.summaryKey(instituteId, day.toISOString().slice(0, 10));

        // Look in Redis first. The function below runs ONLY if the note is missing.
        // 60 = keep the note for 60 seconds.
        return this.redis.getOrSet(cacheKey, 60, async () => {
            // Start of the 3-day window (the chosen day and the 2 days before it)
            const from = new Date(day);
            from.setUTCDate(from.getUTCDate() - 2);

            // One query: count marks grouped by day and status
            const grouped = await this.prisma.attendance.groupBy({
                by: ['date', 'status'],
                where: { instituteId, date: { gte: from, lte: day } },
                _count: { _all: true },
            });

            // Build a small table: "2026-12-18" -> { PRESENT: 5, LATE: 1, ABSENT: 0 }
            const perDay = new Map<string, Record<string, number>>();
            for (const row of grouped) {
                const key = row.date.toISOString().slice(0, 10);
                const entry = perDay.get(key) ?? { PRESENT: 0, LATE: 0, ABSENT: 0 };
                entry[row.status] = row._count._all;
                perDay.set(key, entry);
            }

            // The three days in order: oldest first, chosen day last
            const recent = [2, 1, 0].map((daysAgo) => {
                const d = new Date(day);
                d.setUTCDate(d.getUTCDate() - daysAgo);
                const key = d.toISOString().slice(0, 10);
                const c = perDay.get(key) ?? { PRESENT: 0, LATE: 0, ABSENT: 0 };
                const total = c.PRESENT + c.LATE + c.ABSENT;
                const attended = c.PRESENT + c.LATE; // late still counts as attended
                return {
                    date: key,
                    total,
                    attended,
                    percentage: total ? Math.round((attended / total) * 100) : null, // null = nothing marked
                };
            });

            // The chosen day's numbers for the donut chart
            const today = perDay.get(date) ?? { PRESENT: 0, LATE: 0, ABSENT: 0 };
            return {
                date,
                present: today.PRESENT,
                late: today.LATE,
                absent: today.ABSENT,
                total: today.PRESENT + today.LATE + today.ABSENT,
                recent,
            };
        });
    }
}