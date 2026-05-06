// FILE: src/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/database.module';
import { UpdateUserDto } from './dto/update-user.dto';

const USER_SELECT = {
  id: true,
  phone: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  // Never select: otpCode, refreshToken
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, isDeleted: false },
      select: USER_SELECT,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, isDeleted: false },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updateData: Record<string, string> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.phone !== undefined) updateData.phone = dto.phone;

    return this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: USER_SELECT,
    });
  }

  async deleteAccount(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, isDeleted: false },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Soft delete: anonymise PII and mark as deleted
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        phone: `deleted_${userId}`,
        name: 'Deleted User',
        isDeleted: true,
        refreshToken: null,
        otpCode: null,
        otpExpiry: null,
      },
    });
  }

  async getAllUsers(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const where = { isDeleted: false };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: USER_SELECT,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      data: users,
      total,
      page,
      totalPages,
      hasNextPage: page < totalPages,
    };
  }
}
