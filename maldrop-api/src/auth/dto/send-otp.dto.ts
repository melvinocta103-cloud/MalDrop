// FILE: src/auth/dto/send-otp.dto.ts
import { IsString, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({
    example: '+211912345678',
    description: 'Phone number in E.164 format (must start with +, 7–15 digits)',
  })
  @IsString()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().replace(/[\s\-]/g, '') : value,
  )
  @Matches(/^\+[1-9]\d{6,14}$/, {
    message: 'phone must be in E.164 format (e.g. +211912345678)',
  })
  phone: string;
}
