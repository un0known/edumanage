
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthUser } from '../auth/jwt-payload.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UsersService } from './users.service.js';

// Manage institute users with JWT authentication and owner/teacher role checks.
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  // Create a user within the authenticated owner's institute.
  @Post()
  @Roles('OWNER')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateUserDto) {
    return this.usersService.create(user.instituteId, dto);
  }

  // List users belonging to the authenticated user's institute.
  @Get()
  @Roles('OWNER', 'TEACHER')
  findAll(@CurrentUser() user: AuthUser) {
    return this.usersService.findAll(user.instituteId);
  }

  // Update an institute user by UUID when requested by an owner.
  @Patch(':id')
  @Roles('OWNER')
  update(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(user.instituteId, id, dto);
  }

  // Delete an institute user by UUID when requested by an owner.
  @Delete(':id')
  @Roles('OWNER')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(user.instituteId, id);
  }

}