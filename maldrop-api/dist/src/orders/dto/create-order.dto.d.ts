declare class OrderItemDto {
    productId: string;
    quantity: number;
}
declare class CustomerDto {
    fullName: string;
    phone: string;
    address: string;
    landmark: string;
}
export declare class CreateOrderDto {
    items: OrderItemDto[];
    customer: CustomerDto;
    paymentMethod: string;
    storeId?: string;
    lat?: number;
    lng?: number;
}
export {};
