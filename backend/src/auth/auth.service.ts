import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterInstituteDto } from './dto/register-institute.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js'; // NEW

// Used when the email doesn't exist, so a failed login takes about as long
// as a real one and attackers can't detect valid emails by response speed.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);


// How long a refresh token (and the login cookie) lives: 7 days, in seconds
export const REFRESH_SECONDS = 60 * 60 * 24 * 7;

// After 5 wrong passwords, login is blocked for 15 minutes
const MAX_FAILED_LOGINS = 5;
const LOCK_SECONDS = 15 * 60;

// NEW: the longest an access token can live. The "logged out at" note must outlive it.
const ACCESS_TOKEN_MAX_SECONDS = 60 * 60;

// NEW: name of the note that says "all tokens made before this time are dead"
export const logoutAllKey = (userId: string) => `logout-all-at:${userId}`;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly redis: RedisService,
  ) { }

  // The note's name in Redis. We store a hash of the token, not the token itself,
  // so someone who can read Redis still cannot use the notes as logins.
  private refreshKey(token: string) {
    return `refresh:${createHash('sha256').update(token).digest('hex')}`;
  }

  // the name of one user's list of login notes
  private sessionsKey(userId: string) {
    return `user-sessions:${userId}`;
  }

  // CHANGED: also adds the new note to the user's list
  private async createRefreshToken(userId: string) {
    const token = randomBytes(32).toString('hex');
    const key = this.refreshKey(token);
    await this.redis.set(key, userId, REFRESH_SECONDS);
    await this.redis.addToList(this.sessionsKey(userId), key, REFRESH_SECONDS); // NEW
    return token;
  }

  // Create an institute and its first owner account, hashing the password before storage.
  async registerInstitute(dto: RegisterInstituteDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
      // Create the institute and owner together so the registration is handled as one operation.
      const institute = await this.prisma.institute.create({
        data: {
          name: dto.instituteName,
          code: dto.instituteCode,
          users: {
            create: {
              name: dto.ownerName,
              email: dto.ownerEmail,
              passwordHash,
              role: 'OWNER',
            },
          },
        },
        select: {
          id: true,
          name: true,
          code: true,
          users: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      });

      const [owner] = institute.users;
      return {
        institute: { id: institute.id, name: institute.name, code: institute.code },
        owner,
      };
    } catch (error) {
      // Convert duplicate institute codes or owner emails into a clear conflict response.
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException('Institute code or email is already registered');
      }
      throw error;
    }
  }

  // Verify login credentials and issue a JWT containing the user, institute, and role.
  async login(dto: LoginDto, ip: string) {
    // The counter's name. The same email from another computer has its own counter.
    const failKey = `login-fail:${ip}:${dto.email.toLowerCase()}`;

    // Too many wrong tries already? Stop BEFORE the slow password check.
    const fails = Number((await this.redis.get(failKey)) ?? 0);
    if (fails >= MAX_FAILED_LOGINS) {
      const minutes = Math.max(1, Math.ceil((await this.redis.ttl(failKey)) / 60));
      throw new HttpException(
        `Too many failed attempts. Try again in ${minutes} minute(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // Compare against a dummy hash when the user is absent to reduce timing differences.
    const passwordMatches = await bcrypt.compare(
      dto.password,
      user?.passwordHash ?? DUMMY_HASH,
    );

    if (!user || !passwordMatches) {
      await this.redis.incrWithExpiry(failKey, LOCK_SECONDS); // count this wrong try
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.redis.del(failKey); // correct password, so start from zero again

    // Sign the access token with the identity and authorization claims.
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      instituteId: user.instituteId,
      role: user.role,
    });

    // also create the long-lived refresh token (saved in Redis)
    const refreshToken = await this.createRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        instituteId: user.instituteId,
      },
    };
  }

  // Swap a refresh token for a new access token (and a new refresh token)
  async refresh(oldToken: string) {
    // "take" reads the note and deletes it at once, so the old token never works twice
    const oldKey = this.refreshKey(oldToken);
    const userId = await this.redis.take(oldKey);
    if (!userId) {
      throw new UnauthorizedException('Session expired, please log in again');
    }

    // NEW: the old note is gone, so take it off the user's list too
    await this.redis.removeFromList(this.sessionsKey(userId), oldKey);

    // Read the user again, so a changed role or a deleted user is noticed
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      instituteId: user.instituteId,
      role: user.role,
    });
    const refreshToken = await this.createRefreshToken(user.id);

    return { accessToken, refreshToken };
  }

  // CHANGED: end one login. Delete its note and take it off the user's list.
  async logout(token: string) {
    const key = this.refreshKey(token);
    const userId = await this.redis.take(key);
    if (userId) await this.redis.removeFromList(this.sessionsKey(userId), key);
  }

  // NEW: end ALL logins of one user (every device)
  // End ALL logins of one user (every device)
  async logoutAll(userId: string) {
    const ended = await this.redis.deleteListAndMembers(this.sessionsKey(userId));

    // NEW: remember WHEN this happened (in seconds). Tokens made before it are refused.
    await this.redis.set(
      logoutAllKey(userId),
      String(Math.floor(Date.now() / 1000)),
      ACCESS_TOKEN_MAX_SECONDS,
    );
    return ended;
  }

  // Change the password of a logged-in user, then end ALL their logins
  async changePassword(userId: string, dto: ChangePasswordDto) {
    // Count wrong "current password" tries, like the login does
    const failKey = `pwchange-fail:${userId}`;
    const fails = Number((await this.redis.get(failKey)) ?? 0);
    if (fails >= MAX_FAILED_LOGINS) {
      const minutes = Math.max(1, Math.ceil((await this.redis.ttl(failKey)) / 60));
      throw new HttpException(
        `Too many failed attempts. Try again in ${minutes} minute(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();

    const currentIsRight = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!currentIsRight) {
      await this.redis.incrWithExpiry(failKey, LOCK_SECONDS);
      // 400, not 401: a 401 would make the website think the session expired
      throw new BadRequestException('Current password is wrong');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('New password must be different from the current one');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash } });

    await this.redis.del(failKey); // the right password was typed, so start from zero
    await this.logoutAll(userId); // end every login, on every device
    return { changed: true };
  }

  // Load the authenticated user's profile and associated institute.
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        institute: { select: { id: true, name: true, code: true } },
      },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }
}