import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterInstituteDto } from './dto/register-institute.dto.js';

// Used when the email doesn't exist, so a failed login takes about as long
// as a real one and attackers can't detect valid emails by response speed.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async registerInstitute(dto: RegisterInstituteDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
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
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException('Institute code or email is already registered');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user?.passwordHash ?? DUMMY_HASH,
    );

    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      instituteId: user.instituteId,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        instituteId: user.instituteId,
      },
    };
  }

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