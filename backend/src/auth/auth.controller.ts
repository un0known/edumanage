import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
  Patch,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService, REFRESH_SECONDS } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterInstituteDto } from './dto/register-institute.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import type { AuthUser } from './jwt-payload.js';
import { ChangePasswordDto } from './dto/change-password.dto.js'; // NEW
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  // CHANGED: one place that sets the refresh cookie.
  // Remembered: lives 7 days. Not remembered: no maxAge, so the browser deletes it on close.
  private setRefreshCookie(res: Response, token: string, remember: boolean) {
    res.cookie('refreshToken', token, {
      httpOnly: true, // scripts on the page cannot read it
      sameSite: 'lax', // not sent along with requests from other websites
      secure: process.env.NODE_ENV === 'production', // HTTPS only when live
      path: '/api/auth', // sent only to /api/auth/... routes
      ...(remember ? { maxAge: REFRESH_SECONDS * 1000 } : {}), // in milliseconds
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
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // CHANGED: "remember" is split off too, so it never appears in the JSON body
    const { refreshToken, remember, ...result } = await this.authService.login(
      dto,
      req.ip ?? 'unknown',
    );
    this.setRefreshCookie(res, refreshToken, remember);
    return result;
  }

  // Swap the cookie for a new access token
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const oldToken = req.cookies?.refreshToken as string | undefined;
    if (!oldToken) throw new UnauthorizedException('No session');

    const { refreshToken, remember, ...result } = await this.authService.refresh(oldToken);
    this.setRefreshCookie(res, refreshToken, remember); // same choice as before
    return result; // { accessToken }
  }

  // Log out. Works even if the session already expired, so it never fails.
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.refreshToken as string | undefined;
    if (token) await this.authService.logout(token);

    // The path must match the one used when the cookie was set.
    res.clearCookie('refreshToken', { path: '/api/auth' });
    return { loggedOut: true };
  }

  // Log out of ALL devices. The user must be logged in.
  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logoutAll(
    @CurrentUser() user: AuthUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ended = await this.authService.logoutAll(user.id);
    res.clearCookie('refreshToken', { path: '/api/auth' });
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


  // Update my own profile (name, email, phone)
  @Patch('me')
  @UseGuards(JwtAuthGuard)
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(user.id, dto);
  }
}
