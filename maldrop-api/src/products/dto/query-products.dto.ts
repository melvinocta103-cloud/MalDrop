// FILE: src/products/dto/query-products.dto.ts
import { IsOptional, IsString, IsInt, IsIn, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT } from '../../common/constants/app.constants';

export class QueryProductsDto {
  @ApiProperty({ required: false, description: 'Category slug filter' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  category?: string;

  @ApiProperty({ required: false, description: 'Search query (name + description)' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  q?: string;

  @ApiProperty({ required: false, enum: ['all', 'popular', 'inStock'] })
  @IsOptional()
  @IsString()
  @IsIn(['all', 'popular', 'inStock'])
  filter?: string;

  @ApiProperty({ required: false, default: DEFAULT_PAGE })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = DEFAULT_PAGE;

  @ApiProperty({ required: false, default: DEFAULT_LIMIT, maximum: MAX_LIMIT })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_LIMIT)
  limit?: number = DEFAULT_LIMIT;

  @ApiProperty({ required: false, description: 'Store ID for inventory filtering' })
  @IsOptional()
  @IsString()
  storeId?: string;
}
