// FILE: src/products/products.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../database/database.module';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { DEFAULT_PAGE, DEFAULT_LIMIT } from '../common/constants/app.constants';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async getProducts(query: QueryProductsDto) {
    const page = query.page || DEFAULT_PAGE;
    const limit = query.limit || DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {};

    // Category filter
    if (query.category) {
      where.category = query.category;
    }

    // Search query — name OR description (case-insensitive)
    if (query.q && query.q.trim()) {
      const searchTerm = query.q.trim();
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    // Filter: popular or inStock
    if (query.filter === 'popular') {
      where.isPopular = true;
    } else if (query.filter === 'inStock') {
      where.inStock = true;
    }

    // Store filter
    if (query.storeId) {
      where.inventory = {
        some: {
          storeId: query.storeId,
          isActive: true,
        },
      };
    }

    const include: Prisma.ProductInclude = query.storeId
      ? { inventory: { where: { storeId: query.storeId } } }
      : {};

    const [rawProducts, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: Object.keys(include).length > 0 ? include : undefined,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    const data = rawProducts.map((p: any) => {
      if (query.storeId && p.inventory && p.inventory.length > 0) {
        const inv = p.inventory[0];
        const { inventory, ...rest } = p;
        return {
          ...rest,
          price: inv.sellingPrice ?? p.price,
          inStock: inv.isActive && inv.stockQuantity > 0,
        };
      }
      return p;
    });

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      data,
      total,
      page,
      totalPages,
      hasNextPage: page < totalPages,
    };
  }

  async getProductById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async getFeaturedProducts() {
    return this.prisma.product.findMany({
      where: { isPopular: true, inStock: true },
      orderBy: { createdAt: 'desc' },
      take: DEFAULT_LIMIT,
    });
  }

  async getProductsByCategory(categorySlug: string) {
    const data = await this.prisma.product.findMany({
      where: { category: categorySlug },
      orderBy: { createdAt: 'desc' },
    });

    return { data, total: data.length };
  }

  async createProduct(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        name: dto.name,
        category: dto.category,
        price: dto.price,
        rating: dto.rating ?? 0,
        reviewCount: dto.reviewCount ?? 0,
        deliveryTime: dto.deliveryTime,
        image: dto.image,
        description: dto.description,
        inStock: dto.inStock ?? true,
        isPopular: dto.isPopular ?? false,
      },
    });
  }

  async updateProduct(id: string, dto: UpdateProductDto) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.product.update({
      where: { id },
      data: dto,
    });
  }

  async deleteProduct(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Soft-delete: mark as out of stock and unpopular instead of hard-deleting.
    // Hard DELETE throws FK constraint error (P2003) if any OrderItem references
    // this product. The product remains in the DB for order history integrity.
    await this.prisma.product.update({
      where: { id },
      data: { inStock: false, isPopular: false, stockQuantity: 0 },
    });
  }
}
