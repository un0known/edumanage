import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterInstituteDto } from './dto/register-institute.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import type { AuthUser } from './jwt-payload.js';
// import { Roles } from './roles.decorator.js';
// import { RolesGuard } from './roles.guard.js';

// Expose public registration/login endpoints and authenticated profile access.
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Register a new institute and return the authenticated account details.
  @Post('register-institute')
  registerInstitute(@Body() dto: RegisterInstituteDto) {
    return this.authService.registerInstitute(dto);
  }

  // Authenticate institute credentials and return an access token.
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // Return the profile of the user extracted from the valid JWT.
  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return this.authService.getProfile(user.id);
  }

  // TEMPORARY: proves the roles guard works. Delete after testing.
  // @Get('roles-test')
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles('STUDENT')
  // rolesTest() {
  //   return { message: 'You are a student' };
  // }
}