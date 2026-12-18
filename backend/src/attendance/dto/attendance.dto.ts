import { Type } from 'class-transformer';
import {
    ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsUUID, Matches, ValidateNested,
} from 'class-validator';

// Dates travel as plain "YYYY-MM-DD" text, like 2026-12-18
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_MESSAGE = 'date must look like 2026-12-18';

// Used by GET /attendance?batchId=...&date=...
export class AttendanceQueryDto {
    @IsUUID()
    batchId!: string;

    @Matches(DATE_RE, { message: DATE_MESSAGE })
    date!: string;
}

// One student's mark inside the save request
export class AttendanceRecordDto {
    @IsUUID()
    studentId!: string;

    @IsIn(['PRESENT', 'ABSENT', 'LATE'])
    status!: 'PRESENT' | 'ABSENT' | 'LATE';
}

// Body of PUT /attendance
export class SaveAttendanceDto {
    @IsUUID()
    batchId!: string;

    @Matches(DATE_RE, { message: DATE_MESSAGE })
    date!: string;

    @IsArray()
    @ArrayMinSize(1)
    @ArrayMaxSize(500)
    @ValidateNested({ each: true })
    @Type(() => AttendanceRecordDto)
    records!: AttendanceRecordDto[];
}

// Used by GET /attendance/summary?date=...
export class AttendanceSummaryQueryDto {
    @Matches(DATE_RE, { message: DATE_MESSAGE })
    date!: string;
}