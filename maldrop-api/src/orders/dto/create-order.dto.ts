// FILE: src/orders/dto/create-order.dto.ts
import {
  IsArray,
  IsString,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  IsIn,
  Min,
  Max,
  MinLength,
  MaxLength,
  Matches,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MAX_ORDER_ITEMS, MAX_CART_QUANTITY, MIN_CART_QUANTITY } from '../../common/constants/app.constants';

class OrderItemDto {
  @ApiProperty({ description: 'Product UUID' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 2, minimum: 1, maximum: 20 })
  @IsInt()
  @Min(MIN_CART_QUANTITY)
  @Max(MAX_CART_QUANTITY)
  quantity: number;
}

class CustomerDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName: string;

  @ApiProperty({ example: '+211 912 345 678' })
  @IsString()
  @Matches(/^[0-9+\s\-]{7,15}$/, {
    message: 'phone must be a valid phone number (7–15 characters)',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  phone: string;

  @ApiProperty({ example: 'Muniki, Juba' })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  address: string;

  @ApiProperty({ example: 'Near Custom Market' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  landmark: string;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderItemDto], description: 'Order items (1–50)' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_ORDER_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({ type: CustomerDto })
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @ApiProperty({ enum: ['cash', 'card'] })
  @IsString()
  @IsIn(['cash', 'card'])
  paymentMethod: string;

  @ApiProperty({ required: false, description: 'Store ID for inventory routing' })
  @IsOptional()
  @IsString()
  storeId?: string;

  @ApiProperty({ required: false, description: 'Delivery latitude' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  lat?: number;

  @ApiProperty({ required: false, description: 'Delivery longitude' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  lng?: number;
}
