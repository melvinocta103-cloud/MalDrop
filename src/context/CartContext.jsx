import { createContext, useCallback, useMemo, useRef } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, MAX_CART_QUANTITY, CART_STORAGE_KEY } from '../config/constants';
import env from '../config/env';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const CartContext = createContext(null);

export const CartProvider = ({ children, onItemAdded, onItemRemoved }) => {
  const [items, setItems] = useLocalStorage(CART_STORAGE_KEY, []);
  const lastRemovedItem = useRef(null);

  // In live mode, reject any cart items with non-UUID IDs (stale mock data).
  // In mock mode, keep everything.
  const safeItems = useMemo(() => {
    if (!Array.isArray(items)) return [];
    if (env.isMockEnabled) return items;
    return items.filter((item) => UUID_REGEX.test(item.id));
  }, [items]);

  const addItem = useCallback(
    (product, isAuthenticated) => {
      if (!isAuthenticated) {
        return 'AUTH_REQUIRED';
      }
      setItems((prev) => {
        if (!Array.isArray(prev)) return [{ ...product, quantity: 1 }];
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: Math.min(item.quantity + 1, MAX_CART_QUANTITY) }
              : item
          );
        }
        return [...prev, { ...product, quantity: 1 }];
      });
      if (onItemAdded) {
        onItemAdded(product);
      }
      return 'OK';
    },
    [setItems, onItemAdded]
  );

  const removeItem = useCallback(
    (id) => {
      const removedItem = safeItems.find((item) => item.id === id);
      setItems((prev) => {
        if (!Array.isArray(prev)) return [];
        return prev.filter((item) => item.id !== id);
      });
      if (removedItem) {
        lastRemovedItem.current = removedItem;
        if (onItemRemoved) {
          onItemRemoved(removedItem);
        }
      }
    },
    [setItems, onItemRemoved, safeItems]
  );

  const updateQuantity = useCallback(
    (id, qty) => {
      if (qty < 1) {
        removeItem(id);
        return;
      }
      const clampedQty = Math.min(Math.max(qty, 1), MAX_CART_QUANTITY);
      setItems((prev) => {
        if (!Array.isArray(prev)) return [];
        return prev.map((item) =>
          item.id === id ? { ...item, quantity: clampedQty } : item
        );
      });
    },
    [setItems, removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, [setItems]);

  const cartCount = useMemo(
    () => safeItems.reduce((sum, item) => sum + item.quantity, 0),
    [safeItems]
  );

  const cartSubtotal = useMemo(
    () => safeItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [safeItems]
  );

  const hasFreeDelivery = useMemo(
    () => cartSubtotal >= FREE_DELIVERY_THRESHOLD,
    [cartSubtotal]
  );

  const deliveryFee = useMemo(
    () => (hasFreeDelivery ? 0 : safeItems.length > 0 ? DELIVERY_FEE : 0),
    [hasFreeDelivery, safeItems.length]
  );

  const cartTax = useMemo(
    () => Math.round(cartSubtotal * 0.18),
    [cartSubtotal]
  );

  const cartTotal = useMemo(
    () => cartSubtotal + deliveryFee + cartTax,
    [cartSubtotal, deliveryFee, cartTax]
  );

  const value = useMemo(
    () => ({
      items: safeItems,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      cartCount,
      cartSubtotal,
      deliveryFee,
      cartTax,
      hasFreeDelivery,
      cartTotal,
    }),
    [
      safeItems,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      cartCount,
      cartSubtotal,
      deliveryFee,
      cartTax,
      hasFreeDelivery,
      cartTotal,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
