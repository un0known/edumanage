import { ConflictException, Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterInstituteDto } from './dto/register-institute.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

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
}