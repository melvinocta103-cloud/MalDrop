// FILE: src/pages/ProductListingPage.jsx
import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, XCircle } from 'lucide-react';
import Layout from '../components/layout/Layout';
import ProductGrid from '../components/product/ProductGrid';
import Chip from '../components/ui/Chip';
import EmptyState from '../components/ui/EmptyState';
import ErrorFallback from '../components/ui/ErrorFallback';
import SkeletonCard from '../components/ui/SkeletonCard';
import SkeletonChip from '../components/ui/SkeletonChip';
import Pagination from '../components/ui/Pagination';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import useProducts from '../hooks/useProducts';
import usePagination from '../hooks/usePagination';

const filters = [
  { key: 'all', label: 'All' },
  { key: 'popular', label: 'Popular' },
  { key: 'inStock', label: 'In Stock' },
];

const ProductListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const activeFilter = searchParams.get('filter') || 'all';
  
  const [inputValue, setInputValue] = useState(queryParam);

  // Update input text when URL param changes externally (e.g. going back)
  useEffect(() => {
    setInputValue(queryParam);
  }, [queryParam]);

  const handleFilterChange = useCallback((filterKey) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (filterKey === 'all') {
        next.delete('filter');
      } else {
        next.set('filter', filterKey);
      }
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const handleClearSearch = useCallback(() => {
    setInputValue('');
    setSearchParams({});
  }, [setSearchParams]);

  const handleSearchChange = useCallback((e) => {
    const val = e.target.value;
    setInputValue(val);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val.trim()) {
        next.set('q', val);
      } else {
        next.delete('q');
      }
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const { page, goToPage, reset } = usePagination(1);

  // Reset pagination when query or filter changes
  useEffect(() => {
    reset();
    window.scrollTo(0, 0);
  }, [queryParam, activeFilter, reset]);

  const { 
    products, 
    isEmpty,
    isLoading,
    isError,
    error,
    totalPages,
    refetch
  } = useProducts({ 
    query: queryParam, 
    filter: activeFilter,
    page 
  });

  return (
    <Layout>
      <div className="mb-4">
        {/* Search Input */}
        <div className="relative mb-6 max-w-xl">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={20} strokeWidth={1.5} className="text-ui-muted" />
          </div>
          <input
            type="text"
            value={inputValue}
            onChange={handleSearchChange}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full pl-10 pr-10 py-2.5 bg-ui-surface border border-ui-border rounded-card 
                       focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-brand-secondary
                       shadow-subtle"
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-2">
            {isLoading && inputValue && (
              <LoadingSpinner size={16} className="flex items-center" />
            )}
            {inputValue && !isLoading && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="text-ui-muted hover:text-brand-secondary focus:outline-none"
              >
                <XCircle size={16} strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        <h1 className="text-xl font-bold text-brand-secondary mb-3">
          {queryParam ? `Results for "${queryParam}"` : 'All Products'}
        </h1>

        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 mb-3">
          {isLoading && !products.length ? (
            Array.from({ length: 4 }).map((_, i) => <SkeletonChip key={i} />)
          ) : (
            filters.map((f) => (
              <Chip
                key={f.key}
                label={f.label}
                isActive={activeFilter === f.key}
                onClick={() => handleFilterChange(f.key)}
              />
            ))
          )}
        </div>

        {!isError && !isLoading && (
          <p className="text-sm text-ui-muted">
            Showing {products.length} result{products.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {isError && !products.length ? (
        <ErrorFallback error={error} onRetry={refetch} />
      ) : isEmpty ? (
        <EmptyState
          icon={Search}
          heading="No results found"
          message={
            queryParam
              ? `We couldn't find anything matching "${queryParam}".`
              : 'No products match the selected filter.'
          }
          ctaLabel={queryParam ? 'Clear search' : undefined}
          onCta={queryParam ? handleClearSearch : undefined}
        />
      ) : (
        <>
          {isLoading && !products.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <ProductGrid products={products} isLoading={isLoading} />
          )}
          
          <Pagination 
            page={page} 
            totalPages={totalPages} 
            onPageChange={goToPage} 
            isLoading={isLoading} 
          />
        </>
      )}
    </Layout>
  );
};

export default ProductListingPage;
