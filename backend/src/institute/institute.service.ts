import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateInstituteDto } from './dto/update-institute.dto.js';

@Injectable()
export class InstituteService {
  constructor(private readonly prisma: PrismaService) {}

  // The institute details, plus the owner's name and email (read only)
  async get(instituteId: string) {
    const institute = await this.prisma.institute.findUnique({
      where: { id: instituteId },
      select: {
        id: true,
        name: true,
        code: true,
        phone: true,
        address: true,
        establishedYear: true,
        users: { where: { role: 'OWNER' }, select: { name: true, email: true }, take: 1 },
      },
    });
    if (!institute) throw new NotFoundException('Institute not found');

    const { users, ...rest } = institute;
    return { ...rest, owner: users[0] ?? null };
  }

  async update(instituteId: string, dto: UpdateInstituteDto) {
    await this.prisma.institute.update({
      where: { id: instituteId }, // the id comes from the token, never from the request body
      data: {
        name: dto.name,
        phone: dto.phone ? dto.phone : null,
        address: dto.address ? dto.address : null,
        establishedYear: dto.establishedYear ?? null,
      },
    });
    return this.get(instituteId);
  }
}