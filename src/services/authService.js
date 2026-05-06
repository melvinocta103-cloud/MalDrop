// FILE: src/services/authService.js
import env from '../config/env';
import * as api from './api';
import { setToken, clearToken, getToken } from './tokenManager';

const USER_STORAGE_KEY = 'maldrop_user';

/**
 * Step 1: Request an OTP for the given phone number.
 * POST /auth/send-otp → { message, isNewUser }
 */
export const sendOtp = async (phone, signal) => {
  return api.post('/auth/send-otp', { phone }, signal);
};

/**
 * Step 2: Verify OTP and receive JWT tokens.
 * POST /auth/verify-otp → { accessToken, refreshToken, user, isNewUser }
 */
export const verifyOtp = async ({ phone, otp, name }, signal) => {
  const body = { phone, otp };
  if (name) body.name = name;

  const result = await api.post('/auth/verify-otp', body, signal);
  // accessToken is stored in memory, refreshToken is in HttpOnly cookie
  setToken(result.accessToken);
  storeUser(result.user);
  return result;
};

/**
 * Log out — invalidate refresh token server-side and clear local storage.
 * POST /auth/logout
 */
export const logout = async (signal) => {
  try {
    await api.post('/auth/logout', {}, signal);
  } catch {
    // Swallow — we're clearing tokens regardless
  }
  clearAll();
};

/**
 * Get the currently stored user object (or null).
 */
export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * Check if the user has a stored access token in memory.
 */
export const isAuthenticated = () => !!getToken();

/**
 * Hydrate the in-memory access token on app load using the HttpOnly refresh cookie.
 */
export const hydrate = () => api.refreshSession();

// ── Internal helpers ────────────────────────────────────────────────

function storeUser(user) {
  if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function clearAll() {
  clearToken();
  localStorage.removeItem(USER_STORAGE_KEY);
}
