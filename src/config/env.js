// FILE: src/config/env.js
const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  env: import.meta.env.VITE_ENV,
  isMockEnabled: import.meta.env.VITE_MOCK_ENABLED === 'true',
  isDevelopment: import.meta.env.VITE_ENV === 'development',
  isProduction: import.meta.env.VITE_ENV === 'production',
  requestTimeout: Number(import.meta.env.VITE_REQUEST_TIMEOUT),
  toastDuration: Number(import.meta.env.VITE_TOAST_DURATION),
};

export default env;
