// FILE: src/common/constants/app.constants.ts
export const DELIVERY_FEE = 500;
export const FREE_DELIVERY_THRESHOLD = 5000;
export const MAX_CART_QUANTITY = 20;
export const MIN_CART_QUANTITY = 1;
export const MAX_ORDER_ITEMS = 50;
export const BCRYPT_ROUNDS = 12;
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 12;
export const MAX_LIMIT = 48;
export const DEFAULT_ESTIMATED_DELIVERY = '30 minutes';
export const RESET_TOKEN_EXPIRY_HOURS = 1;
export const AUTH_THROTTLE_TTL = 15 * 60 * 1000; // 15 minutes in ms
export const AUTH_THROTTLE_LIMIT = 5;
export const RESET_THROTTLE_TTL = 60 * 60 * 1000; // 1 hour in ms
export const RESET_THROTTLE_LIMIT = 3;

// Quick-Commerce Location & Delivery Constants
export const DEFAULT_SEARCH_RADIUS_KM = 5.0;
export const MAX_SERVICEABLE_RADIUS_KM = 10.0;
export const BASE_PREPARATION_TIME_MINS = 15;
export const DELIVERY_TIME_PER_KM_MINS = 5;
export const MIN_ETA_MINS = 20;
export const MAX_ETA_MINS = 60;
