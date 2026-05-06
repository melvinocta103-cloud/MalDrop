// FILE: src/hooks/useProducts.js
import { useMemo, useCallback } from 'react';
import useAsync from './useAsync';
import useDebounce from './useDebounce';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import { useLocation } from './useLocation';
import { useState, useEffect } from 'react';
import useInventoryWebSocket from './useInventoryWebSocket';

/**
 * @param {object} options
 * @param {string} [options.categorySlug] — category slug (e.g. 'food'), NOT a UUID
 * @param {string} [options.query]
 * @param {string} [options.filter]
 * @param {number} [options.page]
 */
const useProducts = ({ categorySlug, query, filter, page = 1 } = {}) => {
  const debouncedQuery = useDebounce(query || '', 300);
  const { storeId } = useLocation();

  const fetchProducts = useCallback(
    (signal) =>
      getProducts({
        categorySlug,
        query: debouncedQuery,
        filter: filter || 'all',
        page,
        storeId,
        signal,
      }),
    [categorySlug, debouncedQuery, filter, page, storeId]
  );

  const fetchCategories = useCallback(
    (signal) => getCategories(signal),
    []
  );

  const {
    data: productData,
    isLoading: productsLoading,
    isError,
    error,
    execute: refetch,
  } = useAsync(fetchProducts, [categorySlug, debouncedQuery, filter, page, storeId], {
    immediate: !!storeId, // Wait for storeId to be available before fetching products
    initialData: { data: [], total: 0, page: 1, totalPages: 1, hasNextPage: false },
  });

  const { data: categories } = useAsync(fetchCategories, [], {
    immediate: true,
    initialData: [],
  });

  const [localProducts, setLocalProducts] = useState([]);

  useEffect(() => {
    if (productData) {
      setLocalProducts(productData.data);
    }
  }, [productData]);

  useInventoryWebSocket(storeId, (update) => {
    setLocalProducts((prev) =>
      prev.map((p) =>
        p.id === update.productId
          ? { ...p, stockQuantity: update.stockQuantity, inStock: update.inStock }
          : p
      )
    );
  });

  const products = localProducts;

  const total = productData ? productData.total : 0;
  const totalPages = productData ? productData.totalPages : 1;
  const hasNextPage = productData ? productData.hasNextPage : false;

  const isEmpty = products.length === 0 && !productsLoading && !isError;

  return {
    products,
    categories: categories || [],
    total,
    totalPages,
    hasNextPage,
    isLoading: productsLoading,
    isError,
    error,
    isEmpty,
    refetch,
  };
};

export default useProducts;
