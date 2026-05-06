// FILE: src/products/products.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get paginated products with filters' })
  async getProducts(@Query() query: QueryProductsDto) {
    return this.productsService.getProducts(query);
  }

  @Get('featured')
  @Public()
  @ApiOperation({ summary: 'Get featured/popular products' })
  async getFeaturedProducts() {
    return this.productsService.getFeaturedProducts();
  }

  @Get('category/:categorySlug')
  @Public()
  @ApiOperation({ summary: 'Get products by category slug' })
  async getProductsByCategory(
    @Param('categorySlug') categorySlug: string,
  ) {
    // Reject excessively long or empty slugs
    if (!categorySlug || categorySlug.length > 50) {
      throw new BadRequestException('Invalid category slug');
    }
    return this.productsService.getProductsByCategory(categorySlug);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a single product by ID' })
  async getProductById(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.getProductById(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a product (admin only)' })
  async createProduct(@Body() dto: CreateProductDto) {
    return this.productsService.createProduct(dto);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a product (admin only)' })
  async updateProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.updateProduct(id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a product (admin only)' })
  async deleteProduct(@Param('id', ParseUUIDPipe) id: string) {
    await this.productsService.deleteProduct(id);
    return { message: 'Product deleted' };
  }
}
