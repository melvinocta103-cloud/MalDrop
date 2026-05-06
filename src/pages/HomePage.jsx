import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Truck } from 'lucide-react';
import Layout from '../components/layout/Layout';
import ProductGrid from '../components/product/ProductGrid';
import ProductCard from '../components/product/ProductCard';
import CategoryCard from '../components/product/CategoryCard';
import Button from '../components/ui/Button';
import ErrorFallback from '../components/ui/ErrorFallback';
import SkeletonCard from '../components/ui/SkeletonCard';
import useProducts from '../hooks/useProducts';
import useCart from '../hooks/useCart';
import { useLocation } from '../hooks/useLocation';
import { FREE_DELIVERY_THRESHOLD } from '../config/constants';
import { formatCurrency } from '../utils/formatCurrency';

const HomePage = () => {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { storeName, estimatedTime } = useLocation();
  
  const { 
    products, 
    categories, 
    isLoading, 
    isError, 
    error, 
    refetch 
  } = useProducts();

  const popularProducts = products.filter((p) => p.isPopular);

  const handleCategoryClick = useCallback(
    (categorySlug) => {
      navigate(`/category/${categorySlug}`);
    },
    [navigate]
  );

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-brand-secondary to-brand-secondary/90 rounded-panel p-6 md:p-8 mb-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-brand-accent/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-1.5 text-brand-accent text-sm mb-3 sm:hidden">
            <MapPin size={20} strokeWidth={1.5} className="w-4 h-4" />
            <span className="max-w-[150px] truncate">{storeName || 'Your area'} ▾</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Everything delivered
            <br />
            <span className="text-brand-primary">{estimatedTime ? `in ${estimatedTime}` : 'fast'}</span>
          </h1>
          <p className="text-sm text-white/70 mb-4">
            Food, groceries, essentials & more — right to your doorstep
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/products')}
          >
            Browse Products
            <ArrowRight size={20} strokeWidth={1.5} className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Promo Banner */}
      <section className="bg-brand-accent/10 border border-brand-accent/30 rounded-card p-3 mb-6 flex items-center gap-2">
        <Truck size={20} strokeWidth={1.5} className="text-brand-primary flex-shrink-0" />
        <p className="text-sm text-brand-secondary font-medium">
          Free delivery on orders above <strong>{formatCurrency(FREE_DELIVERY_THRESHOLD)}</strong>
        </p>
      </section>

      {/* Category Chips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-brand-secondary mb-3">
          Categories
        </h2>
        <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-1">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.slug || cat.id}
              category={cat}
              onClick={() => handleCategoryClick(cat.slug)}
            />
          ))}
        </div>
      </section>

      {/* Popular Products */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-brand-secondary mb-3">
          Popular Right Now 🔥
        </h2>
        {isError && !products.length ? (
          <ErrorFallback error={error} onRetry={refetch} />
        ) : (
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-1">
            {isLoading && !products.length ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[200px] max-w-[200px]">
                  <SkeletonCard />
                </div>
              ))
            ) : popularProducts.length > 0 ? (
              popularProducts.map((product) => (
                <div key={product.id} className="min-w-[200px] max-w-[200px]">
                  <ProductCard product={product} onAddToCart={addItem} />
                </div>
              ))
            ) : (
              <p className="text-sm text-ui-muted py-2">No popular items right now.</p>
            )}
          </div>
        )}
      </section>

      {/* All Products */}
      <section>
        <h2 className="text-lg font-semibold text-brand-secondary mb-3">
          All Products
        </h2>
        {isError && !products.length ? (
          <ErrorFallback error={error} onRetry={refetch} />
        ) : (
          <ProductGrid products={products} isLoading={isLoading && !products.length} />
        )}
      </section>
    </Layout>
  );
};

export default HomePage;
