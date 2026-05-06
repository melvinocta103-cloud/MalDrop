// FILE: src/orders/orders.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../database/database.module';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus, Role } from '@prisma/client';
import { EventsGateway } from '../events/events.gateway';
import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  DEFAULT_ESTIMATED_DELIVERY,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  BASE_PREPARATION_TIME_MINS,
  DELIVERY_TIME_PER_KM_MINS,
  MIN_ETA_MINS,
  MAX_ETA_MINS,
} from '../common/constants/app.constants';

/**
 * Valid order status transitions (state machine).
 * Key = current status, Value = set of allowed next statuses.
 */
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
  [OrderStatus.PREPARING]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    // 1. Validate all products exist and are in stock
    const productIds = dto.items.map((item) => item.productId);

    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, price: true, inStock: true, stockQuantity: true },
    });

    let storeInventories: any[] = [];
    if (dto.storeId) {
      storeInventories = await this.prisma.storeInventory.findMany({
        where: { storeId: dto.storeId, productId: { in: productIds } },
      });
    }

    const productMap = new Map(
      products.map((p) => {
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
          } else {
            return [
              p.id,
              { ...p, inStock: false, stockQuantity: 0, isStoreInventory: true },
            ];
          }
        }
        return [p.id, { ...p, isStoreInventory: false }];
      })
    );

    // Check all products were found
    if (products.length !== productIds.length) {
      const foundIds = new Set(products.map((p) => p.id));
      const missingIds = productIds.filter((id) => !foundIds.has(id));
      throw new BadRequestException(`Products not found: ${missingIds.join(', ')}`);
    }

    // Check all products are in stock
    const mappedProducts = productIds.map((id) => productMap.get(id)!);
    const outOfStock = mappedProducts.filter((p) => !p.inStock);
    if (outOfStock.length > 0) {
      throw new BadRequestException(
        `Out of stock: ${outOfStock.map((p) => p.name).join(', ')}`,
      );
    }

    // 2. Check stock quantities are sufficient
    for (const item of dto.items) {
      const product = productMap.get(item.productId)!;
      if (product.stockQuantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${product.name}": requested ${item.quantity}, available ${product.stockQuantity}`,
        );
      }
    }
    // 3. Calculate totals from REAL product prices (never trust frontend)
    let subtotal = 0;
    const orderItems = dto.items.map((item) => {
      const product = productMap.get(item.productId)!;
      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      };
    });

    // Calculate 18% Sales Tax
    const taxTotal = Math.round(subtotal * 0.18);

    // 4. Apply delivery fee logic
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const total = subtotal + taxTotal + deliveryFee;

    // Calculate ETA
    let estimatedTime = DEFAULT_ESTIMATED_DELIVERY;
    if (dto.storeId && dto.lat && dto.lng) {
      const store = await this.prisma.darkStore.findUnique({
        where: { id: dto.storeId },
      });
      if (store) {
        const distanceKm = this.calculateDistance(
          dto.lat,
          dto.lng,
          store.latitude,
          store.longitude,
        );
        const eta =
          BASE_PREPARATION_TIME_MINS +
          Math.ceil(distanceKm * DELIVERY_TIME_PER_KM_MINS);
        const clampedEta = Math.min(Math.max(eta, MIN_ETA_MINS), MAX_ETA_MINS);
        estimatedTime = `${clampedEta} minutes`;
      }
    }

    // 5. Create order + items + decrement stock in a single transaction
    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId,
          status: OrderStatus.CONFIRMED,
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

      // Decrement stock atomically
      for (const item of dto.items) {
        const pInfo = productMap.get(item.productId)!;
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

          this.eventsGateway.broadcastStockUpdate(
            dto.storeId,
            item.productId,
            finalStockQuantity,
            finalInStock,
          );
        } else {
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

          this.eventsGateway.broadcastStockUpdate(
            'global',
            item.productId,
            finalStockQuantity,
            finalInStock,
          );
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

  async getOrderById(orderId: string, userId: string, userRole: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: { product: { select: { image: true } } },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Ownership check: customers can only see their own orders
    if (userRole === Role.CUSTOMER && order.userId !== userId) {
      throw new ForbiddenException('You do not have permission to view this order');
    }

    return order;
  }

  async getMyOrders(userId: string, page: number = DEFAULT_PAGE, limit: number = DEFAULT_LIMIT) {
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

  async getAllOrders(page: number, limit: number, status?: OrderStatus) {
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

  async updateOrderStatus(orderId: string, newStatus: OrderStatus) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Validate status transition
    const allowedTransitions = VALID_TRANSITIONS[order.status];
    if (!allowedTransitions.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from "${order.status}" to "${newStatus}". ` +
        `Allowed transitions: ${allowedTransitions.length > 0 ? allowedTransitions.join(', ') : 'none (terminal state)'}`,
      );
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus },
      include: { items: true },
    });
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

