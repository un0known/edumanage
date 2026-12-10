import type { User } from '../generated/prisma/client.js';

// Taken from the database model, so it can't drift from your schema.
export type UserRole = User['role'];

// What we put inside the token (set in AuthService.login)
export interface JwtPayload {
  sub: string;
  instituteId: string;
  role: UserRole;
}

// What the guard attaches to each request after verifying the token
export interface AuthUser {
  id: string;
  instituteId: string;
  role: UserRole;
}

export interface AuthRequest {
  headers: { authorization?: string };
  user?: AuthUser;
}