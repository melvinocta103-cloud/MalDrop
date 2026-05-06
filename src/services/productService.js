// FILE: src/services/productService.js
import env from '../config/env';
import { products as mockProducts } from '../data/mockData';
import { simulateDelay } from '../utils/simulateDelay';
import * as api from './api';

const applyFilters = (data, { categorySlug, query, filter }) => {
  let result = [...data];

  if (categorySlug) {
    result = result.filter((p) => p.category === categorySlug);
  }

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (filter === 'popular') {
    result = result.filter((p) => p.isPopular);
  } else if (filter === 'inStock') {
    result = result.filter((p) => p.inStock);
  }

  return result;
};

const paginate = (data, page, limit) => {
  const total = data.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const clampedPage = Math.min(Math.max(page, 1), totalPages);
  const start = (clampedPage - 1) * limit;
  const end = start + limit;

  return {
    data: data.slice(start, end),
    total,
    page: clampedPage,
    totalPages,
    hasNextPage: clampedPage < totalPages,
  };
};

/**
 * Fetch paginated products with optional filters.
 * `categorySlug` is the category slug (e.g. 'food', 'drinks'), NOT a UUID.
 */
export const getProducts = async ({
  categorySlug,
  query,
  filter,
  page = 1,
  limit = 12,
  storeId,
  signal,
} = {}) => {
  if (env.isMockEnabled) {
    await simulateDelay(400, 800, signal);
    const filtered = applyFilters(mockProducts, { categorySlug, query, filter });
    return paginate(filtered, page, limit);
  }

  const params = new URLSearchParams();
  if (categorySlug) params.set('category', categorySlug);
  if (query) params.set('q', query);
  if (filter && filter !== 'all') params.set('filter', filter);
  if (storeId) params.set('storeId', storeId);
  params.set('page', String(page));
  params.set('limit', String(limit));

  return api.get(`/products?${params.toString()}`, signal);
};

export const getProductById = async (id, signal) => {
  if (env.isMockEnabled) {
    await simulateDelay(400, 800, signal);
    return mockProducts.find((p) => p.id === id) || null;
  }

  return api.get(`/products/${id}`, signal);
};

export const getFeaturedProducts = async (signal) => {
  if (env.isMockEnabled) {
    await simulateDelay(400, 800, signal);
    return mockProducts.filter((p) => p.isPopular);
  }

  return api.get('/products/featured', signal);
};

export const getProductsByCategory = async (categorySlug, signal) => {
  if (env.isMockEnabled) {
    await simulateDelay(400, 800, signal);
    const filtered = mockProducts.filter((p) => p.category === categorySlug);
    return { data: filtered, total: filtered.length };
  }

  return api.get(`/products/category/${categorySlug}`, signal);
};
