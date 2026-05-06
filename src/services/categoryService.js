// FILE: src/services/categoryService.js
import env from '../config/env';
import { categories as mockCategories } from '../data/mockData';
import { simulateDelay } from '../utils/simulateDelay';
import * as api from './api';

export const getCategories = async (signal) => {
  if (env.isMockEnabled) {
    await simulateDelay(200, 400, signal);
    return [...mockCategories];
  }

  return api.get('/categories', signal);
};

/**
 * Fetch a single category by its slug (the public identifier).
 * The backend route is GET /categories/:slug and does `findUnique({ where: { slug } })`.
 */
export const getCategoryBySlug = async (slug, signal) => {
  if (env.isMockEnabled) {
    await simulateDelay(200, 400, signal);
    return mockCategories.find((c) => c.slug === slug) || null;
  }

  return api.get(`/categories/${slug}`, signal);
};
