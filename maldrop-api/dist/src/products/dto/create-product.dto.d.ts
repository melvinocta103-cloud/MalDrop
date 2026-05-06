export declare class CreateProductDto {
    name: string;
    category: string;
    price: number;
    rating?: number;
    reviewCount?: number;
    deliveryTime: number;
    image: string;
    description: string;
    inStock?: boolean;
    isPopular?: boolean;
}
