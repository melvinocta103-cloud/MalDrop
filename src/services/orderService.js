// FILE: src/services/orderService.js
import env from '../config/env';
import { generateOrderId } from '../utils/generateOrderId';
import { simulateDelay } from '../utils/simulateDelay';
import { ORDER_DATA_STORAGE_KEY } from '../config/constants';
import * as api from './api';

export const createOrder = async (
  { items, customer, paymentMethod, storeId, lat, lng },
  signal
) => {
  if (env.isMockEnabled) {
    await simulateDelay(1000, 1500, signal);
    const order = {
      orderId: generateOrderId(),
      estimatedDelivery: null, // Let the backend calculate real ETA
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      items,
      customer,
      paymentMethod,
      storeId,
    };
    sessionStorage.setItem(ORDER_DATA_STORAGE_KEY, JSON.stringify(order));
    return order;
  }

  // Forward storeId + coordinates so the backend can associate the order
  // with the correct store and calculate delivery ETA / routing.
  return api.post(
    '/orders',
    { items, customer, paymentMethod, storeId, lat, lng },
    signal
  );
};

export const getOrderById = async (orderId, signal) => {
  if (env.isMockEnabled) {
    await simulateDelay(1000, 1500, signal);
    const stored = sessionStorage.getItem(ORDER_DATA_STORAGE_KEY);
    if (!stored) return null;
    try {
      const order = JSON.parse(stored);
      return order.orderId === orderId ? order : null;
    } catch {
      return null;
    }
  }

  return api.get(`/orders/${orderId}`, signal);
};
