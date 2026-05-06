import React from 'react';
import ProductCard from './ProductCard';
import SkeletonCard from '../ui/SkeletonCard';
import useCart from '../../hooks/useCart';

const ProductGrid = ({ products, isLoading, skeletonCount = 6 }) => {
  const { addItem } = useCart();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <SkeletonCard key={`skeleton-${i}`} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={addItem}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
