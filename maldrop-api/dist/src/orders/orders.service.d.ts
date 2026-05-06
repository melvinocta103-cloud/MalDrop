import { PrismaService } from '../database/database.module';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus } from '@prisma/client';
import { EventsGateway } from '../events/events.gateway';
export declare class OrdersService {
    private readonly prisma;
    private readonly eventsGateway;
    private readonly logger;
    constructor(prisma: PrismaService, eventsGateway: EventsGateway);
    createOrder(userId: string, dto: CreateOrderDto): Promise<{
        orderId: string;
        estimatedDelivery: string;
        status: string;
        createdAt: string;
    }>;
    getOrderById(orderId: string, userId: string, userRole: string): Promise<{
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
    getMyOrders(userId: string, page?: number, limit?: number): Promise<{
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
    getAllOrders(page: number, limit: number, status?: OrderStatus): Promise<{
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
    updateOrderStatus(orderId: string, newStatus: OrderStatus): Promise<{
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
    private calculateDistance;
}
