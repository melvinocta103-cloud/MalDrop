"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const USER_SELECT = {
    id: true,
    phone: true,
    name: true,
    role: true,
    createdAt: true,
    updatedAt: true,
};
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProfile(userId) {
        const user = await this.prisma.user.findFirst({
            where: { id: userId, isDeleted: false },
            select: USER_SELECT,
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async updateProfile(userId, dto) {
        const user = await this.prisma.user.findFirst({
            where: { id: userId, isDeleted: false },
            select: { id: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const updateData = {};
        if (dto.name !== undefined)
            updateData.name = dto.name;
        if (dto.phone !== undefined)
            updateData.phone = dto.phone;
        return this.prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: USER_SELECT,
        });
    }
    async deleteAccount(userId) {
        const user = await this.prisma.user.findFirst({
            where: { id: userId, isDeleted: false },
            select: { id: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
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
    async getAllUsers(page, limit) {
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
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_module_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map