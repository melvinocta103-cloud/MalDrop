// FILE: src/users/dto/update-user.dto.ts
import { IsOptional, IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiProperty({ example: 'John Doe', required: false })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name?: string;

  @ApiProperty({ example: '+211 912 345 678', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9+\s\-]{7,15}$/, {
    message: 'phone must be a valid phone number (7–15 digits)',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  phone?: string;
}
