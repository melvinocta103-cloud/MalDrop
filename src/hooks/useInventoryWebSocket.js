import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import env from '../config/env';

const MAX_BACKOFF_MS = 30_000;
const BASE_BACKOFF_MS = 1_000;

export const useInventoryWebSocket = (storeId, onStockUpdate) => {
  const callbackRef = useRef(onStockUpdate);
  useEffect(() => { callbackRef.current = onStockUpdate; }, [onStockUpdate]);

  useEffect(() => {
    if (env.isMockEnabled) return;

    const baseUrl = env.apiBaseUrl;
    if (!baseUrl) return;

    const socketUrl = baseUrl.replace('/api/v1', '');
    let attempt = 0;
    let reconnectTimer = null;
    let disposed = false;
    let socket = null;

    const connect = () => {
      if (disposed) return;

      socket = io(socketUrl, {
        reconnection: false,      // we manage reconnection ourselves
        transports: ['websocket', 'polling'],
      });

      socket.on('connect', () => {
        attempt = 0;               // reset backoff on success
        console.log('[WS] Connected to inventory feed');
      });

      socket.on('stock_update', (data) => {
        if (data.storeId === storeId || data.storeId === 'global') {
          callbackRef.current(data);
        }
      });

      socket.on('disconnect', (reason) => {
        console.warn('[WS] Disconnected:', reason);
        scheduleReconnect();
      });

      socket.on('connect_error', (err) => {
        console.warn('[WS] Connection error:', err.message);
        socket.disconnect();
        scheduleReconnect();
      });
    };

    const scheduleReconnect = () => {
      if (disposed) return;
      const delay = Math.min(BASE_BACKOFF_MS * 2 ** attempt, MAX_BACKOFF_MS);
      attempt += 1;
      console.log(`[WS] Reconnecting in ${delay}ms (attempt ${attempt})`);
      reconnectTimer = setTimeout(connect, delay);
    };

    connect();

    return () => {
      disposed = true;
      clearTimeout(reconnectTimer);
      socket?.disconnect();
    };
  }, [storeId]); // callbackRef keeps the callback stable — no need in deps
};

export default useInventoryWebSocket;
