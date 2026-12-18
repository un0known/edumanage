import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthUser } from '../auth/jwt-payload.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { BatchesService } from './batches.service.js';
import { CreateBatchDto } from './dto/create-batch.dto.js';
import { UpdateBatchDto } from './dto/update-batch.dto.js';
import { EnrollStudentsDto } from './dto/enroll-students.dto.js';

// Expose batch CRUD endpoints and apply authentication and role checks to every route.
@Controller('batches')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BatchesController {
  constructor(private readonly batchesService: BatchesService) { }

  // Return batches belonging to the authenticated user's institute.
  @Get()
  @Roles('OWNER', 'TEACHER')
  findAll(@CurrentUser() user: AuthUser) {
    return this.batchesService.findAll(user.instituteId);
  }

  // Create a batch for the authenticated owner's institute.
  @Post()
  @Roles('OWNER')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateBatchDto) {
    return this.batchesService.create(user.instituteId, dto);
  }

  // Partially update an existing batch identified by a valid UUID.
  @Patch(':id')
  @Roles('OWNER')
  update(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBatchDto) {
    return this.batchesService.update(user.instituteId, id, dto);
  }

  // Delete a batch belonging to the authenticated owner's institute.
  @Delete(':id')
  @Roles('OWNER')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.batchesService.remove(user.instituteId, id);
  }

  // List students enrolled in a batch, accessible to both owners and teachers of the institute.
  @Get(':id/students')
  @Roles('OWNER', 'TEACHER')
  listStudents(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.batchesService.listStudents(user.instituteId, id);
  }

  // Enroll students in a batch, restricted to owners of the institute.
  @Post(':id/students')
  @Roles('OWNER')
  enroll(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: EnrollStudentsDto) {
    return this.batchesService.enroll(user.instituteId, id, dto);
  }

  // Remove a student from a batch, restricted to owners of the institute.
  @Delete(':id/students/:studentId')
  @Roles('OWNER')
  removeStudent(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
  ) {
    return this.batchesService.removeStudent(user.instituteId, id, studentId);
  }
}