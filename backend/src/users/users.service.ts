import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) { }

  async create(instituteId: string, dto: CreateUserDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
      return await this.prisma.user.create({
        data: {
          instituteId,
          name: dto.name,
          email: dto.email,
          passwordHash,
          role: dto.role,
        },
        select: USER_SELECT,
      });
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  async update(instituteId: string, id: string, dto: UpdateUserDto) {
    try {
      const { count } = await this.prisma.user.updateMany({
        where: { id, instituteId, role: { not: 'OWNER' } },
        data: { name: dto.name, email: dto.email },
      });
      if (count === 0) throw new NotFoundException('User not found');
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }

    return this.prisma.user.findUniqueOrThrow({ where: { id }, select: USER_SELECT });
  }

  async remove(instituteId: string, id: string) {
    const { count } = await this.prisma.user.deleteMany({
      where: { id, instituteId, role: { not: 'OWNER' } },
    });
    if (count === 0) throw new NotFoundException('User not found');
    return { deleted: true };
  }

  findAll(instituteId: string) {
    return this.prisma.user.findMany({
      where: { instituteId },
      select: USER_SELECT,
      orderBy: { createdAt: 'asc' },
    });
  }
}