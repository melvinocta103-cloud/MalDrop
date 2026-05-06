// FILE: src/services/api.js
import env from '../config/env';
import { getToken, setToken, clearToken } from './tokenManager';

const createError = (message, status, code = 'API_ERROR', fields = null) => ({
  message,
  status,
  code,
  fields,
  timestamp: Date.now(),
});

/**
 * Unwrap legacy TransformInterceptor responses.
 * If the backend still wraps with { data, requestId, timestamp },
 * extract and return just `data`.  Otherwise return as-is.
 */
const unwrapIfNeeded = (json) => {
  if (
    json &&
    typeof json === 'object' &&
    'data' in json &&
    'requestId' in json &&
    'timestamp' in json
  ) {
    return json.data;
  }
  return json;
};

let refreshPromise = null;

const attemptTokenRefresh = async () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${env.apiBaseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        clearToken();
        return null;
      }

      const data = await response.json();
      setToken(data.accessToken);
      return data.accessToken;
    } catch {
      clearToken();
      return null;
    } finally {
      // Clear AFTER the promise settles so all concurrent waiters
      // share the same promise and don't spawn duplicates.
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

const request = async (method, path, body, options = {}, _isRetry = false) => {
  const { signal, params } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.requestTimeout);

  // Correctly handle AbortSignal if provided
  if (signal instanceof AbortSignal) {
    signal.addEventListener('abort', () => controller.abort());
  } else if (signal && typeof signal.addEventListener === 'function') {
    // Fallback for polyfills or older environments if needed
    signal.addEventListener('abort', () => controller.abort());
  }

  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions = {
    method,
    headers,
    signal: controller.signal,
    credentials: 'include',
  };

  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    fetchOptions.body = JSON.stringify(body);
  }

  // Construct URL with params if they exist
  let url = `${env.apiBaseUrl}${path}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, value);
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  try {
    const response = await fetch(url, fetchOptions);

    // Handle 401 — attempt token refresh once, then retry
    const isAuthEndpoint = path.includes('/auth/');
    if (response.status === 401 && !_isRetry && !isAuthEndpoint) {
      const newToken = await attemptTokenRefresh();
      if (newToken) {
        clearTimeout(timeoutId);
        return request(method, path, body, options, true);
      }
      throw createError('Please sign in to continue.', 401, 'AUTH_ERROR');
    }

    if (!response.ok) {
      let errorMessage = response.statusText || 'Request failed';
      let fields = null;
      try {
        const errorBody = await response.json();
        if (errorBody.error) errorMessage = errorBody.error;
        if (errorBody.fields) fields = errorBody.fields;
      } catch {}
      throw createError(errorMessage, response.status, 'API_ERROR', fields);
    }

    try {
      const data = await response.json();
      return unwrapIfNeeded(data);
    } catch {
      throw createError('Invalid response', 0, 'PARSE_ERROR');
    }
  } catch (error) {
    if (error.code === 'API_ERROR' || error.code === 'PARSE_ERROR' || error.code === 'AUTH_ERROR') {
      throw error;
    }
    if (error.name === 'AbortError') {
      throw error;
    }
    throw createError(
      error.message || 'Network error',
      0,
      'API_ERROR'
    );
  } finally {
    clearTimeout(timeoutId);
  }
};

export const get = (path, options) => request('GET', path, null, options);
export const post = (path, body, options) => request('POST', path, body, options);
export const put = (path, body, options) => request('PUT', path, body, options);
export const patch = (path, body, options) => request('PATCH', path, body, options);
export const del = (path, options) => request('DELETE', path, null, options);
export const refreshSession = attemptTokenRefresh;
