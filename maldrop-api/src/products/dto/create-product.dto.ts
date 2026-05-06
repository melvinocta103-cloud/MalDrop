// FILE: src/products/dto/create-product.dto.ts
import {
  IsString,
  IsInt,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsUrl,
  Min,
  Max,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Grilled Tilapia Platter' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @ApiProperty({ example: 'food', description: 'Category slug' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  category: string;

  @ApiProperty({ example: 3500, description: 'Price in SSP (integer)' })
  @IsInt()
  @Min(1)
  @Max(1000000)
  price: number;

  @ApiProperty({ example: 4.5, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number;

  @ApiProperty({ example: 0, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  reviewCount?: number;

  @ApiProperty({ example: 30, description: 'Delivery time in minutes' })
  @IsInt()
  @Min(1)
  @Max(300)
  deliveryTime: number;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @IsString()
  @IsUrl()
  image: string;

  @ApiProperty({ example: 'Freshly grilled Nile tilapia served with ugali.' })
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  inStock?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  isPopular?: boolean;
}
