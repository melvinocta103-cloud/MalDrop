// FILE: src/auth/auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../database/database.module';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { BCRYPT_ROUNDS } from '../common/constants/app.constants';

const OTP_EXPIRY_MINUTES = 5;
const OTP_LENGTH = 6;
const MAX_OTP_ATTEMPTS = 5;

interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: { id: string; name: string; phone: string; role: string };
  isNewUser: boolean;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Step 1: Send OTP to phone number.
   * Creates a new user record if the phone doesn't exist yet.
   * In development, logs the OTP. In production, calls SMS gateway or fails loudly.
   */
  async sendOtp(dto: SendOtpDto): Promise<{ message: string; isNewUser: boolean }> {
    const phone = this.normalizePhone(dto.phone);

    // Generate a 6-digit numeric OTP
    const otp = this.generateOtp();
    const hashedOtp = await bcrypt.hash(otp, BCRYPT_ROUNDS);
    const expiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Find or create user
    let user = await this.prisma.user.findUnique({ where: { phone } });
    let isNewUser = false;

    if (user) {
      if (user.isDeleted) {
        throw new BadRequestException('This account has been deactivated.');
      }

      // Existing user — set new OTP and reset attempt counter
      await this.prisma.user.update({
        where: { id: user.id },
        data: { otpCode: hashedOtp, otpExpiry: expiry, otpAttempts: 0 },
      });
    } else {
      // New user — create with a placeholder name (will be updated on verify)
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

    // Deliver the OTP
    await this.deliverOtp(phone, otp);

    return {
      message: 'OTP sent successfully',
      isNewUser,
    };
  }

  /**
   * Step 2: Verify OTP and return JWT tokens.
   *
   * Security:
   *   - Checks attempt count BEFORE any bcrypt comparison.
   *   - Increments attempts atomically on every verification attempt.
   *   - Locks out after MAX_OTP_ATTEMPTS (requires requesting a new OTP).
   *   - Clears OTP + resets attempts on successful verification.
   */
  async verifyOtp(dto: VerifyOtpDto): Promise<AuthResult> {
    const phone = this.normalizePhone(dto.phone);

    const user = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (!user || user.isDeleted) {
      throw new UnauthorizedException('Invalid phone number or OTP.');
    }

    if (!user.otpCode || !user.otpExpiry) {
      throw new BadRequestException('No OTP was requested for this number. Please request a new one.');
    }

    // Check attempt count FIRST — before any verification work
    if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
      // Clear the OTP so they must request a fresh one
      await this.prisma.user.update({
        where: { id: user.id },
        data: { otpCode: null, otpExpiry: null, otpAttempts: 0 },
      });
      throw new BadRequestException('Too many failed attempts. Please request a new OTP.');
    }

    // Check expiry before wasting time on bcrypt
    if (new Date() > user.otpExpiry) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { otpCode: null, otpExpiry: null, otpAttempts: 0 },
      });
      throw new BadRequestException('OTP has expired. Please request a new one.');
    }

    // Increment attempts atomically BEFORE verifying
    await this.prisma.user.update({
      where: { id: user.id },
      data: { otpAttempts: { increment: 1 } },
    });

    // Now verify OTP
    const isMatch = await bcrypt.compare(dto.otp, user.otpCode);
    if (!isMatch) {
      const remaining = MAX_OTP_ATTEMPTS - (user.otpAttempts + 1);
      throw new UnauthorizedException(
        remaining > 0
          ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
          : 'Invalid OTP. Too many failed attempts. Please request a new OTP.',
      );
    }

    // ── Success — clear OTP + reset attempts ──────────────────────

    const updateData: Record<string, unknown> = {
      otpCode: null,
      otpExpiry: null,
      otpAttempts: 0,
    };

    // If name provided and user still has placeholder name, update it
    const isNewUser = user.name === 'MalDrop User';
    if (dto.name && dto.name.trim().length >= 2) {
      updateData.name = dto.name.trim();
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });

    // Generate JWT tokens
    const tokens = await this.generateTokens(user.id, user.phone, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    const updatedName = (updateData.name as string) || user.name;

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

  /**
   * Refresh an access token using a valid refresh token.
   */
  async refresh(rawRefreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const separatorIndex = rawRefreshToken.indexOf(':');
    if (separatorIndex === -1) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const userId = rawRefreshToken.substring(0, separatorIndex);
    const tokenPart = rawRefreshToken.substring(separatorIndex + 1);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, phone: true, role: true, refreshToken: true, isDeleted: true },
    });

    if (!user || user.isDeleted || !user.refreshToken) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const isMatch = await bcrypt.compare(tokenPart, user.refreshToken);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Rotate tokens
    const tokens = await this.generateTokens(user.id, user.phone, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
  }

  /**
   * Log out — invalidate refresh token.
   */
  async logout(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  // ── Private helpers ──────────────────────────────────────────────────

  /**
   * Deliver the OTP to the user.
   * - Development: logs to console (safe — Logger.debug won't appear in prod log levels).
   * - Production: MUST have an SMS gateway configured. Fails loudly if not.
   */
  private async deliverOtp(phone: string, otp: string): Promise<void> {
    const nodeEnv = this.configService.get<string>('nodeEnv');

    if (nodeEnv !== 'production') {
      // Development / staging — log the OTP for manual testing
      this.logger.debug(`[DEV] OTP for ${phone}: ${otp}`);
      return;
    }

    // Production — SMS gateway integration required
    // Replace this block with your SMS provider (Twilio, Africa's Talking, etc.)
    //
    // Example:
    //   await this.smsService.send(phone, `Your MalDrop code: ${otp}`);
    //
    // If no SMS service is configured, fail loudly so the issue is caught immediately
    // rather than silently succeeding while users never receive their OTP.
    throw new InternalServerErrorException(
      'SMS gateway not configured. Cannot deliver OTP in production.',
    );
  }

  private normalizePhone(phone: string): string {
    // Strip whitespace and dashes, ensure consistent format
    return phone.replace(/[\s\-]/g, '');
  }

  private generateOtp(): string {
    // Cryptographically secure 6-digit OTP
    const buffer = randomBytes(4);
    const num = buffer.readUInt32BE(0) % 1_000_000;
    return num.toString().padStart(OTP_LENGTH, '0');
  }

  private async generateTokens(
    userId: string,
    phone: string,
    role: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { sub: userId, phone, role };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.secret'),
      expiresIn: this.configService.get<string>('jwt.expiresIn'),
    });

    // Format: "userId:randomHex" — enables O(1) lookup on refresh
    const randomPart = randomBytes(64).toString('hex');
    const refreshToken = `${userId}:${randomPart}`;

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const tokenPart = refreshToken.substring(refreshToken.indexOf(':') + 1);
    const hashedToken = await bcrypt.hash(tokenPart, BCRYPT_ROUNDS);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hashedToken },
    });
  }
}
