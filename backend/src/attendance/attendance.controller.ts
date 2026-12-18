import { Body, Controller, Get, Put, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthUser } from '../auth/jwt-payload.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AttendanceService } from './attendance.service.js';
import { AttendanceQueryDto, SaveAttendanceDto, AttendanceSummaryQueryDto } from './dto/attendance.dto.js';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
    constructor(private readonly attendanceService: AttendanceService) { }

    // GET /api/attendance?batchId=...&date=2026-12-18
    @Get()
    @Roles('OWNER', 'TEACHER')
    sheet(@CurrentUser() user: AuthUser, @Query() query: AttendanceQueryDto) {
        return this.attendanceService.getSheet(user.instituteId, query.batchId, query.date);
    }

    // PUT /api/attendance  (save the marks for one batch and one day)
    @Put()
    @Roles('OWNER', 'TEACHER')
    save(@CurrentUser() user: AuthUser, @Body() dto: SaveAttendanceDto) {
        return this.attendanceService.save(user.instituteId, dto);
    }

    // GET /api/attendance/summary?date=2026-12-18  (numbers for the dashboard chart)
    @Get('summary')
    @Roles('OWNER', 'TEACHER')
    summary(@CurrentUser() user: AuthUser, @Query() query: AttendanceSummaryQueryDto) {
        return this.attendanceService.summary(user.instituteId, query.date);
    }
}