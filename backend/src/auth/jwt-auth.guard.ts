import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AuthRequest, JwtPayload } from './jwt-payload.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  // Validate the Authorization header, verify the JWT, and attach its claims to the request.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();

    // Accept only a Bearer token from the Authorization header.
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing or invalid token');
    }

    try {
      // Verify the signature and decode identity and authorization claims.
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      // Make the authenticated user available to controllers through the current-user decorator.
      request.user = {
        id: payload.sub,
        instituteId: payload.instituteId,
        role: payload.role,
      };
    } catch {
      throw new UnauthorizedException('Missing or invalid token');
    }

    return true;
  }
}