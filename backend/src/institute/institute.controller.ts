import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthUser } from '../auth/jwt-payload.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UpdateInstituteDto } from './dto/update-institute.dto.js';
import { InstituteService } from './institute.service.js';

@Controller('institute')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InstituteController {
  constructor(private readonly instituteService: InstituteService) {}

  // Anyone logged in can read their own institute
  @Get()
  get(@CurrentUser() user: AuthUser) {
    return this.instituteService.get(user.instituteId);
  }

  // Only the OWNER can change it
  @Patch()
  @Roles('OWNER')
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateInstituteDto) {
    return this.instituteService.update(user.instituteId, dto);
  }
}