import { PrismaService } from '../database/database.module';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
export declare class ProductsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getProducts(query: QueryProductsDto): Promise<{
        data: any[];
        total: number;
        page: number;
        totalPages: number;
        hasNextPage: boolean;
    }>;
    getProductById(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        category: string;
        price: number;
        rating: number;
        reviewCount: number;
        deliveryTime: number;
        image: string;
        description: string;
        inStock: boolean;
        isPopular: boolean;
        stockQuantity: number;
    }>;
    getFeaturedProducts(): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        category: string;
        price: number;
        rating: number;
        reviewCount: number;
        deliveryTime: number;
        image: string;
        description: string;
        inStock: boolean;
        isPopular: boolean;
        stockQuantity: number;
    }[]>;
    getProductsByCategory(categorySlug: string): Promise<{
        data: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            category: string;
            price: number;
            rating: number;
            reviewCount: number;
            deliveryTime: number;
            image: string;
            description: string;
            inStock: boolean;
            isPopular: boolean;
            stockQuantity: number;
        }[];
        total: number;
    }>;
    createProduct(dto: CreateProductDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        category: string;
        price: number;
        rating: number;
        reviewCount: number;
        deliveryTime: number;
        image: string;
        description: string;
        inStock: boolean;
        isPopular: boolean;
        stockQuantity: number;
    }>;
    updateProduct(id: string, dto: UpdateProductDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        category: string;
        price: number;
        rating: number;
        reviewCount: number;
        deliveryTime: number;
        image: string;
        description: string;
        inStock: boolean;
        isPopular: boolean;
        stockQuantity: number;
    }>;
    deleteProduct(id: string): Promise<void>;
}
