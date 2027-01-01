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
import { UpdateProfileDto } from './dto/update-profile.dto.js';

// Used when the email doesn't exist, so a failed login takes about as long
// as a real one and attackers can't detect valid emails by response speed.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

// "Remember me" ticked: the login lives 7 days (seconds)
export const REFRESH_SECONDS = 60 * 60 * 24 * 7;

// NEW: "Remember me" unticked: the note lives 1 day (the cookie dies with the browser)
const SESSION_SECONDS = 60 * 60 * 24;

// After 5 wrong passwords, login is blocked for 15 minutes
const MAX_FAILED_LOGINS = 5;
const LOCK_SECONDS = 15 * 60;

// The longest an access token can live. The "logged out at" note must outlive it.
const ACCESS_TOKEN_MAX_SECONDS = 60 * 60;

// Name of the note that says "all tokens made before this time are dead"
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

  // The name of one user's list of login notes
  private sessionsKey(userId: string) {
    return `user-sessions:${userId}`;
  }

  // NEW: the note's value is "userId:1" (remembered) or "userId:0" (not remembered).
  // Old notes have only the user id, so they count as remembered, as before.
  private parseSession(value: string) {
    const [userId, flag] = value.split(':');
    return { userId, remember: flag !== '0' };
  }

  // CHANGED: takes "remember" and uses a different life for the Redis note
  private async createRefreshToken(userId: string, remember: boolean) {
    const token = randomBytes(32).toString('hex');
    const key = this.refreshKey(token);
    await this.redis.set(
      key,
      `${userId}:${remember ? 1 : 0}`,
      remember ? REFRESH_SECONDS : SESSION_SECONDS,
    );
    // The list lives as long as the longest possible note
    await this.redis.addToList(this.sessionsKey(userId), key, REFRESH_SECONDS);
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

    // NEW: if the field is missing, the safer choice is "not remembered"
    const remember = dto.remember ?? false;
    const refreshToken = await this.createRefreshToken(user.id, remember);

    return {
      accessToken,
      refreshToken,
      remember, // NEW: the controller uses it for the cookie, then removes it from the JSON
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
    const value = await this.redis.take(oldKey);
    if (!value) {
      throw new UnauthorizedException('Session expired, please log in again');
    }
    const { userId, remember } = this.parseSession(value); // CHANGED

    // The old note is gone, so take it off the user's list too
    await this.redis.removeFromList(this.sessionsKey(userId), oldKey);

    // Read the user again, so a changed role or a deleted user is noticed
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      instituteId: user.instituteId,
      role: user.role,
    });
    // CHANGED: the new login keeps the same choice as the old one
    const refreshToken = await this.createRefreshToken(user.id, remember);

    return { accessToken, refreshToken, remember };
  }

  // End one login. Delete its note and take it off the user's list.
  async logout(token: string) {
    const key = this.refreshKey(token);
    const value = await this.redis.take(key);
    if (value) {
      const { userId } = this.parseSession(value); // CHANGED
      await this.redis.removeFromList(this.sessionsKey(userId), key);
    }
  }

  // End ALL logins of one user (every device)
  async logoutAll(userId: string) {
    const ended = await this.redis.deleteListAndMembers(this.sessionsKey(userId));

    // Remember WHEN this happened (in seconds). Tokens made before it are refused.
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

  // Check the current password, with the same "5 wrong tries, 15 minutes" block as change password
  private async verifyCurrentPassword(
    user: { id: string; passwordHash: string },
    password?: string,
  ) {
    if (!password) {
      throw new BadRequestException('Enter your current password to change the email');
    }
    const failKey = `pwchange-fail:${user.id}`; // same counter as change password
    const fails = Number((await this.redis.get(failKey)) ?? 0);
    if (fails >= MAX_FAILED_LOGINS) {
      const minutes = Math.max(1, Math.ceil((await this.redis.ttl(failKey)) / 60));
      throw new HttpException(
        `Too many failed attempts. Try again in ${minutes} minute(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (!(await bcrypt.compare(password, user.passwordHash))) {
      await this.redis.incrWithExpiry(failKey, LOCK_SECONDS);
      // 400, not 401, so the website does not think the session expired
      throw new BadRequestException('Current password is wrong');
    }
    await this.redis.del(failKey);
  }

  // Update the logged-in user's own name, email and phone
  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();

    // The email is the login name, so changing it needs the password
    if (dto.email !== user.email) {
      await this.verifyCurrentPassword(user, dto.currentPassword);
    }

    try {
      await this.prisma.user.update({
        where: { id: userId }, // the id comes from the token, never from the request body
        data: { name: dto.name, email: dto.email, phone: dto.phone ? dto.phone : null },
      });
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException('This email is already used by another account');
      }
      throw error;
    }
    return this.getProfile(userId);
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

