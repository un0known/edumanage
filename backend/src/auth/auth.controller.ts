import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterInstituteDto } from './dto/register-institute.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register-institute')
  registerInstitute(@Body() dto: RegisterInstituteDto) {
    return this.authService.registerInstitute(dto);
  }
}