import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

// Limit returned user fields to safe public and administrative details.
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

  // Create an institute user with a securely hashed password.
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

  // Update a non-owner user in the current institute.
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

  // Delete a non-owner institute user.
  async remove(instituteId: string, id: string) {
    const { count } = await this.prisma.user.deleteMany({
      where: { id, instituteId, role: { not: 'OWNER' } },
    });
    if (count === 0) throw new NotFoundException('User not found');
    return { deleted: true };
  }

  // List institute users ordered by account creation time.
  findAll(instituteId: string) {
    return this.prisma.user.findMany({
      where: { instituteId },
      select: USER_SELECT,
      orderBy: { createdAt: 'asc' },
    });
  }
}