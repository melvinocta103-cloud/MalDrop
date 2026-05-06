import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    getProducts(query: QueryProductsDto): Promise<{
        data: any[];
        total: number;
        page: number;
        totalPages: number;
        hasNextPage: boolean;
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
    deleteProduct(id: string): Promise<{
        message: string;
    }>;
}
