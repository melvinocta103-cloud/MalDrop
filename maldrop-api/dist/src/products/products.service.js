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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const app_constants_1 = require("../common/constants/app.constants");
let ProductsService = class ProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProducts(query) {
        const page = query.page || app_constants_1.DEFAULT_PAGE;
        const limit = query.limit || app_constants_1.DEFAULT_LIMIT;
        const skip = (page - 1) * limit;
        const where = {};
        if (query.category) {
            where.category = query.category;
        }
        if (query.q && query.q.trim()) {
            const searchTerm = query.q.trim();
            where.OR = [
                { name: { contains: searchTerm, mode: 'insensitive' } },
                { description: { contains: searchTerm, mode: 'insensitive' } },
            ];
        }
        if (query.filter === 'popular') {
            where.isPopular = true;
        }
        else if (query.filter === 'inStock') {
            where.inStock = true;
        }
        if (query.storeId) {
            where.inventory = {
                some: {
                    storeId: query.storeId,
                    isActive: true,
                },
            };
        }
        const include = query.storeId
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
        const data = rawProducts.map((p) => {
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
    async getProductById(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        return product;
    }
    async getFeaturedProducts() {
        return this.prisma.product.findMany({
            where: { isPopular: true, inStock: true },
            orderBy: { createdAt: 'desc' },
            take: app_constants_1.DEFAULT_LIMIT,
        });
    }
    async getProductsByCategory(categorySlug) {
        const data = await this.prisma.product.findMany({
            where: { category: categorySlug },
            orderBy: { createdAt: 'desc' },
        });
        return { data, total: data.length };
    }
    async createProduct(dto) {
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
    async updateProduct(id, dto) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        return this.prisma.product.update({
            where: { id },
            data: dto,
        });
    }
    async deleteProduct(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        await this.prisma.product.update({
            where: { id },
            data: { inStock: false, isPopular: false, stockQuantity: 0 },
        });
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_module_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map