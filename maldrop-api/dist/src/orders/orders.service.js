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
var OrdersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const client_1 = require("@prisma/client");
const events_gateway_1 = require("../events/events.gateway");
const app_constants_1 = require("../common/constants/app.constants");
const VALID_TRANSITIONS = {
    [client_1.OrderStatus.PENDING]: [client_1.OrderStatus.CONFIRMED, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.CONFIRMED]: [client_1.OrderStatus.PREPARING, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.PREPARING]: [client_1.OrderStatus.OUT_FOR_DELIVERY, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.OUT_FOR_DELIVERY]: [client_1.OrderStatus.DELIVERED, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.DELIVERED]: [],
    [client_1.OrderStatus.CANCELLED]: [],
};
let OrdersService = OrdersService_1 = class OrdersService {
    constructor(prisma, eventsGateway) {
        this.prisma = prisma;
        this.eventsGateway = eventsGateway;
        this.logger = new common_1.Logger(OrdersService_1.name);
    }
    async createOrder(userId, dto) {
        const productIds = dto.items.map((item) => item.productId);
        const products = await this.prisma.product.findMany({
            where: { id: { in: productIds } },
            select: { id: true, name: true, price: true, inStock: true, stockQuantity: true },
        });
        let storeInventories = [];
        if (dto.storeId) {
            storeInventories = await this.prisma.storeInventory.findMany({
                where: { storeId: dto.storeId, productId: { in: productIds } },
            });
        }
        const productMap = new Map(products.map((p) => {
            if (dto.storeId) {
                const inv = storeInventories.find((i) => i.productId === p.id);
                if (inv) {
                    return [
                        p.id,
                        {
                            ...p,
                            price: inv.sellingPrice ?? p.price,
                            inStock: inv.isActive && inv.stockQuantity > 0,
                            stockQuantity: inv.stockQuantity,
                            isStoreInventory: true,
                        },
                    ];
                }
                else {
                    return [
                        p.id,
                        { ...p, inStock: false, stockQuantity: 0, isStoreInventory: true },
                    ];
                }
            }
            return [p.id, { ...p, isStoreInventory: false }];
        }));
        if (products.length !== productIds.length) {
            const foundIds = new Set(products.map((p) => p.id));
            const missingIds = productIds.filter((id) => !foundIds.has(id));
            throw new common_1.BadRequestException(`Products not found: ${missingIds.join(', ')}`);
        }
        const mappedProducts = productIds.map((id) => productMap.get(id));
        const outOfStock = mappedProducts.filter((p) => !p.inStock);
        if (outOfStock.length > 0) {
            throw new common_1.BadRequestException(`Out of stock: ${outOfStock.map((p) => p.name).join(', ')}`);
        }
        for (const item of dto.items) {
            const product = productMap.get(item.productId);
            if (product.stockQuantity < item.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for "${product.name}": requested ${item.quantity}, available ${product.stockQuantity}`);
            }
        }
        let subtotal = 0;
        const orderItems = dto.items.map((item) => {
            const product = productMap.get(item.productId);
            const itemTotal = product.price * item.quantity;
            subtotal += itemTotal;
            return {
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
            };
        });
        const taxTotal = Math.round(subtotal * 0.18);
        const deliveryFee = subtotal >= app_constants_1.FREE_DELIVERY_THRESHOLD ? 0 : app_constants_1.DELIVERY_FEE;
        const total = subtotal + taxTotal + deliveryFee;
        let estimatedTime = app_constants_1.DEFAULT_ESTIMATED_DELIVERY;
        if (dto.storeId && dto.lat && dto.lng) {
            const store = await this.prisma.darkStore.findUnique({
                where: { id: dto.storeId },
            });
            if (store) {
                const distanceKm = this.calculateDistance(dto.lat, dto.lng, store.latitude, store.longitude);
                const eta = app_constants_1.BASE_PREPARATION_TIME_MINS +
                    Math.ceil(distanceKm * app_constants_1.DELIVERY_TIME_PER_KM_MINS);
                const clampedEta = Math.min(Math.max(eta, app_constants_1.MIN_ETA_MINS), app_constants_1.MAX_ETA_MINS);
                estimatedTime = `${clampedEta} minutes`;
            }
        }
        const order = await this.prisma.$transaction(async (tx) => {
            const created = await tx.order.create({
                data: {
                    userId,
                    status: client_1.OrderStatus.CONFIRMED,
                    subtotal,
                    deliveryFee,
                    taxTotal,
                    total,
                    fullName: dto.customer.fullName,
                    phone: dto.customer.phone,
                    address: dto.customer.address,
                    landmark: dto.customer.landmark,
                    paymentMethod: dto.paymentMethod,
                    estimatedTime,
                    storeId: dto.storeId,
                    lat: dto.lat,
                    lng: dto.lng,
                    items: {
                        create: orderItems,
                    },
                },
                include: { items: true },
            });
            for (const item of dto.items) {
                const pInfo = productMap.get(item.productId);
                if (pInfo.isStoreInventory && dto.storeId) {
                    const updated = await tx.storeInventory.update({
                        where: {
                            storeId_productId: {
                                storeId: dto.storeId,
                                productId: item.productId,
                            },
                        },
                        data: { stockQuantity: { decrement: item.quantity } },
                        select: { stockQuantity: true, isActive: true },
                    });
                    let finalInStock = updated.isActive && updated.stockQuantity > 0;
                    let finalStockQuantity = updated.stockQuantity;
                    if (updated.stockQuantity <= 0) {
                        await tx.storeInventory.update({
                            where: {
                                storeId_productId: {
                                    storeId: dto.storeId,
                                    productId: item.productId,
                                },
                            },
                            data: { isActive: false, stockQuantity: 0 },
                        });
                        finalInStock = false;
                        finalStockQuantity = 0;
                    }
                    this.eventsGateway.broadcastStockUpdate(dto.storeId, item.productId, finalStockQuantity, finalInStock);
                }
                else {
                    const updated = await tx.product.update({
                        where: { id: item.productId },
                        data: {
                            stockQuantity: { decrement: item.quantity },
                        },
                        select: { id: true, stockQuantity: true, inStock: true },
                    });
                    let finalInStock = updated.inStock && updated.stockQuantity > 0;
                    let finalStockQuantity = updated.stockQuantity;
                    if (updated.stockQuantity <= 0) {
                        await tx.product.update({
                            where: { id: item.productId },
                            data: { inStock: false, stockQuantity: 0 },
                        });
                        finalInStock = false;
                        finalStockQuantity = 0;
                    }
                    this.eventsGateway.broadcastStockUpdate('global', item.productId, finalStockQuantity, finalInStock);
                }
            }
            return created;
        });
        this.logger.log(`Order ${order.id} created for user ${userId} — total: ${total} SSP`);
        return {
            orderId: order.id,
            estimatedDelivery: order.estimatedTime,
            status: order.status.toLowerCase(),
            createdAt: order.createdAt.toISOString(),
        };
    }
    async getOrderById(orderId, userId, userRole) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                items: {
                    include: { product: { select: { image: true } } },
                },
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (userRole === client_1.Role.CUSTOMER && order.userId !== userId) {
            throw new common_1.ForbiddenException('You do not have permission to view this order');
        }
        return order;
    }
    async getMyOrders(userId, page = app_constants_1.DEFAULT_PAGE, limit = app_constants_1.DEFAULT_LIMIT) {
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.prisma.order.findMany({
                where: { userId },
                include: { items: true },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.order.count({ where: { userId } }),
        ]);
        const totalPages = Math.max(1, Math.ceil(total / limit));
        return {
            data,
            total,
            page,
            totalPages,
            hasNextPage: page < totalPages,
        };
    }
    async getAllOrders(page, limit, status) {
        const skip = (page - 1) * limit;
        const where = status ? { status } : {};
        const [data, total] = await Promise.all([
            this.prisma.order.findMany({
                where,
                skip,
                take: limit,
                include: {
                    items: true,
                    user: { select: { id: true, name: true, phone: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.order.count({ where }),
        ]);
        const totalPages = Math.max(1, Math.ceil(total / limit));
        return {
            data,
            total,
            page,
            totalPages,
            hasNextPage: page < totalPages,
        };
    }
    async updateOrderStatus(orderId, newStatus) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            select: { id: true, status: true },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        const allowedTransitions = VALID_TRANSITIONS[order.status];
        if (!allowedTransitions.includes(newStatus)) {
            throw new common_1.BadRequestException(`Cannot transition from "${order.status}" to "${newStatus}". ` +
                `Allowed transitions: ${allowedTransitions.length > 0 ? allowedTransitions.join(', ') : 'none (terminal state)'}`);
        }
        return this.prisma.order.update({
            where: { id: orderId },
            data: { status: newStatus },
            include: { items: true },
        });
    }
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) *
                Math.cos(lat2 * (Math.PI / 180)) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = OrdersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_module_1.PrismaService,
        events_gateway_1.EventsGateway])
], OrdersService);
//# sourceMappingURL=orders.service.js.map