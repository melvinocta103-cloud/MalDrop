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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = require("bcrypt");
const crypto_1 = require("crypto");
const database_module_1 = require("../database/database.module");
const app_constants_1 = require("../common/constants/app.constants");
const OTP_EXPIRY_MINUTES = 5;
const OTP_LENGTH = 6;
const MAX_OTP_ATTEMPTS = 5;
let AuthService = AuthService_1 = class AuthService {
    constructor(prisma, jwtService, configService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    async sendOtp(dto) {
        const phone = this.normalizePhone(dto.phone);
        const otp = this.generateOtp();
        const hashedOtp = await bcrypt.hash(otp, app_constants_1.BCRYPT_ROUNDS);
        const expiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
        let user = await this.prisma.user.findUnique({ where: { phone } });
        let isNewUser = false;
        if (user) {
            if (user.isDeleted) {
                throw new common_1.BadRequestException('This account has been deactivated.');
            }
            await this.prisma.user.update({
                where: { id: user.id },
                data: { otpCode: hashedOtp, otpExpiry: expiry, otpAttempts: 0 },
            });
        }
        else {
            isNewUser = true;
            user = await this.prisma.user.create({
                data: {
                    phone,
                    name: 'MalDrop User',
                    otpCode: hashedOtp,
                    otpExpiry: expiry,
                    otpAttempts: 0,
                },
            });
        }
        await this.deliverOtp(phone, otp);
        return {
            message: 'OTP sent successfully',
            isNewUser,
        };
    }
    async verifyOtp(dto) {
        const phone = this.normalizePhone(dto.phone);
        const user = await this.prisma.user.findUnique({
            where: { phone },
        });
        if (!user || user.isDeleted) {
            throw new common_1.UnauthorizedException('Invalid phone number or OTP.');
        }
        if (!user.otpCode || !user.otpExpiry) {
            throw new common_1.BadRequestException('No OTP was requested for this number. Please request a new one.');
        }
        if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
            await this.prisma.user.update({
                where: { id: user.id },
                data: { otpCode: null, otpExpiry: null, otpAttempts: 0 },
            });
            throw new common_1.BadRequestException('Too many failed attempts. Please request a new OTP.');
        }
        if (new Date() > user.otpExpiry) {
            await this.prisma.user.update({
                where: { id: user.id },
                data: { otpCode: null, otpExpiry: null, otpAttempts: 0 },
            });
            throw new common_1.BadRequestException('OTP has expired. Please request a new one.');
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: { otpAttempts: { increment: 1 } },
        });
        const isMatch = await bcrypt.compare(dto.otp, user.otpCode);
        if (!isMatch) {
            const remaining = MAX_OTP_ATTEMPTS - (user.otpAttempts + 1);
            throw new common_1.UnauthorizedException(remaining > 0
                ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
                : 'Invalid OTP. Too many failed attempts. Please request a new OTP.');
        }
        const updateData = {
            otpCode: null,
            otpExpiry: null,
            otpAttempts: 0,
        };
        const isNewUser = user.name === 'MalDrop User';
        if (dto.name && dto.name.trim().length >= 2) {
            updateData.name = dto.name.trim();
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: updateData,
        });
        const tokens = await this.generateTokens(user.id, user.phone, user.role);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        const updatedName = updateData.name || user.name;
        this.logger.log(`User ${user.id} authenticated via OTP (phone: ${phone})`);
        return {
            ...tokens,
            user: {
                id: user.id,
                name: updatedName,
                phone: user.phone,
                role: user.role,
            },
            isNewUser,
        };
    }
    async refresh(rawRefreshToken) {
        const separatorIndex = rawRefreshToken.indexOf(':');
        if (separatorIndex === -1) {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
        const userId = rawRefreshToken.substring(0, separatorIndex);
        const tokenPart = rawRefreshToken.substring(separatorIndex + 1);
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, phone: true, role: true, refreshToken: true, isDeleted: true },
        });
        if (!user || user.isDeleted || !user.refreshToken) {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
        const isMatch = await bcrypt.compare(tokenPart, user.refreshToken);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
        const tokens = await this.generateTokens(user.id, user.phone, user.role);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
    }
    async logout(userId) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: null },
        });
    }
    async deliverOtp(phone, otp) {
        const nodeEnv = this.configService.get('nodeEnv');
        if (nodeEnv !== 'production') {
            this.logger.debug(`[DEV] OTP for ${phone}: ${otp}`);
            return;
        }
        throw new common_1.InternalServerErrorException('SMS gateway not configured. Cannot deliver OTP in production.');
    }
    normalizePhone(phone) {
        return phone.replace(/[\s\-]/g, '');
    }
    generateOtp() {
        const buffer = (0, crypto_1.randomBytes)(4);
        const num = buffer.readUInt32BE(0) % 1_000_000;
        return num.toString().padStart(OTP_LENGTH, '0');
    }
    async generateTokens(userId, phone, role) {
        const payload = { sub: userId, phone, role };
        const accessToken = this.jwtService.sign(payload, {
            secret: this.configService.get('jwt.secret'),
            expiresIn: this.configService.get('jwt.expiresIn'),
        });
        const randomPart = (0, crypto_1.randomBytes)(64).toString('hex');
        const refreshToken = `${userId}:${randomPart}`;
        return { accessToken, refreshToken };
    }
    async updateRefreshToken(userId, refreshToken) {
        const tokenPart = refreshToken.substring(refreshToken.indexOf(':') + 1);
        const hashedToken = await bcrypt.hash(tokenPart, app_constants_1.BCRYPT_ROUNDS);
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: hashedToken },
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_module_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map