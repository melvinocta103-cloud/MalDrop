// FILE: src/pages/CategoryPage.jsx
import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import Layout from '../components/layout/Layout';
import ProductGrid from '../components/product/ProductGrid';
import EmptyState from '../components/ui/EmptyState';
import ErrorFallback from '../components/ui/ErrorFallback';
import SkeletonChip from '../components/ui/SkeletonChip';
import SkeletonCard from '../components/ui/SkeletonCard';
import Pagination from '../components/ui/Pagination';
import useProducts from '../hooks/useProducts';
import usePagination from '../hooks/usePagination';

const CategoryPage = () => {
  // URL param is now the category slug (e.g. 'food', 'drinks'), not a UUID
  const { categorySlug } = useParams();
  const navigate = useNavigate();

  const { page, goToPage, reset } = usePagination(1);

  // Reset pagination when category changes
  useEffect(() => {
    reset();
  }, [categorySlug, reset]);

  const {
    products,
    categories,
    isEmpty,
    isLoading,
    isError,
    error,
    totalPages,
    refetch,
  } = useProducts({ categorySlug, page });

  const category = categories.find((c) => c.slug === categorySlug);

  return (
    <Layout>
      <div className="mb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex items-center gap-1.5 text-sm text-ui-muted hover:text-brand-primary
                     transition-colors mb-3
                     focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 rounded-card p-1"
        >
          <ArrowLeft size={20} strokeWidth={1.5} className="w-4 h-4" />
          Back
        </button>

        {!categories.length && isLoading ? (
          <div className="flex gap-2 items-center">
            <SkeletonChip />
            <div className="h-6 w-32 bg-ui-border rounded-sm animate-pulse" />
          </div>
        ) : category ? (
          <div className="flex items-center gap-2">
            <span className="text-2xl">{category.emoji}</span>
            <h1 className="text-xl font-bold text-brand-secondary">
              {category.label}
            </h1>
          </div>
        ) : (
          <h1 className="text-xl font-bold text-brand-secondary">Category</h1>
        )}
      </div>

      {isError && !products.length ? (
        <ErrorFallback error={error} onRetry={refetch} />
      ) : isEmpty ? (
        <EmptyState
          icon={Package}
          heading="No products found"
          message={
            category
              ? `There are currently no products in ${category.label}.`
              : 'This category does not exist.'
          }
          ctaLabel="Go Back"
          onCta={() => navigate(-1)}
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

export default CategoryPage;
