import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../redis/redis.service.js'; // NEW
import { logoutAllKey } from './auth.service.js'; // NEW
import type { AuthRequest, JwtPayload } from './jwt-payload.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly redis: RedisService, // NEW
  ) {}

  // Validate the Authorization header, verify the JWT, and attach its claims to the request.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();

    // Accept only a Bearer token from the Authorization header.
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing or invalid token');
    }

    // CHANGED: "iat" = the second this token was made (the JWT library adds it)
    let payload: JwtPayload & { iat?: number };
    try {
      // Verify the signature and decode identity and authorization claims.
      payload = await this.jwtService.verifyAsync<JwtPayload & { iat?: number }>(token);
    } catch {
      throw new UnauthorizedException('Missing or invalid token');
    }

    // NEW: was "sign out of all devices" used after this token was made?
    const loggedOutAt = await this.redis.get(logoutAllKey(payload.sub));
    if (loggedOutAt && (payload.iat ?? 0) < Number(loggedOutAt)) {
      throw new UnauthorizedException('Session ended, please log in again');
    }

    // Make the authenticated user available to controllers through the current-user decorator.
    request.user = {
      id: payload.sub,
      instituteId: payload.instituteId,
      role: payload.role,
    };

    return true;
  }
}