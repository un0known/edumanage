import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req, // NEW
  Res,
  UnauthorizedException, // NEW
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express'; // CHANGED: Request added
import { AuthService, REFRESH_SECONDS } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterInstituteDto } from './dto/register-institute.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import type { AuthUser } from './jwt-payload.js';
import { ChangePasswordDto } from './dto/change-password.dto.js'; // NEW

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  // NEW: one place that sets the refresh cookie
  private setRefreshCookie(res: Response, token: string) {
    res.cookie('refreshToken', token, {
      httpOnly: true, // scripts on the page cannot read it
      sameSite: 'lax', // not sent along with requests from other websites
      secure: process.env.NODE_ENV === 'production', // HTTPS only when live
      path: '/api/auth', // sent only to /api/auth/... routes
      maxAge: REFRESH_SECONDS * 1000, // in milliseconds
    });
  }

  @Post('register-institute')
  registerInstitute(@Body() dto: RegisterInstituteDto) {
    return this.authService.registerInstitute(dto);
  }

  // Authenticate institute credentials and return an access token.
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request, // NEW: to read the computer's address
    @Res({ passthrough: true }) res: Response,
  ) {
    const { refreshToken, ...result } = await this.authService.login(dto, req.ip ?? 'unknown');
    this.setRefreshCookie(res, refreshToken);
    return result;
  }


  // NEW: swap the cookie for a new access token
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {

    const oldToken = req.cookies?.refreshToken as string | undefined;
    if (!oldToken) throw new UnauthorizedException('No session');

    const { refreshToken, ...result } = await this.authService.refresh(oldToken);
    this.setRefreshCookie(res, refreshToken); // a new cookie replaces the old one
    return result; // { accessToken }
  }

  // NEW: log out. Works even if the session already expired, so it never fails.
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.refreshToken as string | undefined;
    if (token) await this.authService.logout(token); // delete the Redis note

    // Remove the cookie from the browser. The path must match the one used when it was set.
    res.clearCookie('refreshToken', { path: '/api/auth' });
    return { loggedOut: true };
  }


  // NEW: log out of ALL devices. The user must be logged in.
  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logoutAll(
    @CurrentUser() user: AuthUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ended = await this.authService.logoutAll(user.id);
    res.clearCookie('refreshToken', { path: '/api/auth' }); // also clear this browser
    return { loggedOutEverywhere: true, sessionsEnded: ended };
  }

  // Change the password. The user must be logged in and know the current password.
  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.changePassword(user.id, dto);
    res.clearCookie('refreshToken', { path: '/api/auth' }); // also clear this browser
    return { changed: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return this.authService.getProfile(user.id);
  }
}