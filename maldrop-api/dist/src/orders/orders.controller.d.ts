import { OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtPayload } from '../auth/decorators/current-user.decorator';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    createOrder(user: JwtPayload, dto: CreateOrderDto): Promise<{
        orderId: string;
        estimatedDelivery: string;
        status: string;
        createdAt: string;
    }>;
    getMyOrders(user: JwtPayload, page?: number, limit?: number): Promise<{
        data: ({
            items: {
                id: string;
                name: string;
                price: number;
                productId: string;
                quantity: number;
                orderId: string;
            }[];
        } & {
            id: string;
            address: string;
            createdAt: Date;
            updatedAt: Date;
            storeId: string | null;
            phone: string;
            total: number;
            fullName: string;
            landmark: string;
            paymentMethod: string;
            lat: number | null;
            lng: number | null;
            status: import(".prisma/client").$Enums.OrderStatus;
            subtotal: number;
            deliveryFee: number;
            estimatedTime: string;
            taxTotal: number;
            userId: string;
        })[];
        total: number;
        page: number;
        totalPages: number;
        hasNextPage: boolean;
    }>;
    getAllOrders(page?: number, limit?: number, status?: OrderStatus): Promise<{
        data: ({
            user: {
                id: string;
                name: string;
                phone: string;
            };
            items: {
                id: string;
                name: string;
                price: number;
                productId: string;
                quantity: number;
                orderId: string;
            }[];
        } & {
            id: string;
            address: string;
            createdAt: Date;
            updatedAt: Date;
            storeId: string | null;
            phone: string;
            total: number;
            fullName: string;
            landmark: string;
            paymentMethod: string;
            lat: number | null;
            lng: number | null;
            status: import(".prisma/client").$Enums.OrderStatus;
            subtotal: number;
            deliveryFee: number;
            estimatedTime: string;
            taxTotal: number;
            userId: string;
        })[];
        total: number;
        page: number;
        totalPages: number;
        hasNextPage: boolean;
    }>;
    getOrderById(id: string, user: JwtPayload): Promise<{
        items: ({
            product: {
                image: string;
            };
        } & {
            id: string;
            name: string;
            price: number;
            productId: string;
            quantity: number;
            orderId: string;
        })[];
    } & {
        id: string;
        address: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        phone: string;
        total: number;
        fullName: string;
        landmark: string;
        paymentMethod: string;
        lat: number | null;
        lng: number | null;
        status: import(".prisma/client").$Enums.OrderStatus;
        subtotal: number;
        deliveryFee: number;
        estimatedTime: string;
        taxTotal: number;
        userId: string;
    }>;
    updateOrderStatus(id: string, dto: UpdateOrderStatusDto): Promise<{
        items: {
            id: string;
            name: string;
            price: number;
            productId: string;
            quantity: number;
            orderId: string;
        }[];
    } & {
        id: string;
        address: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string | null;
        phone: string;
        total: number;
        fullName: string;
        landmark: string;
        paymentMethod: string;
        lat: number | null;
        lng: number | null;
        status: import(".prisma/client").$Enums.OrderStatus;
        subtotal: number;
        deliveryFee: number;
        estimatedTime: string;
        taxTotal: number;
        userId: string;
    }>;
}
