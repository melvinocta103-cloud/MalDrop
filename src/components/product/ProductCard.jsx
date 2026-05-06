import React, { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Clock, Lock } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import SafeImage from '../ui/SafeImage';
import useAuth from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import useToast from '../../hooks/useToast';

const ProductCard = memo(({ product, onAddToCart }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { location } = useLocation();
  const { toast } = useToast();

  const handleAddToCart = useCallback(() => {
    if (!isAuthenticated) {
      toast.info('Sign in to add items to your cart');
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    if (product.inStock && onAddToCart) {
      const result = onAddToCart(product, isAuthenticated);
      if (result === 'AUTH_REQUIRED') {
        toast.info('Sign in to add items to your cart');
        navigate('/login', { state: { from: window.location.pathname } });
      }
    }
  }, [product, onAddToCart, isAuthenticated, navigate, toast]);

  return (
    <article className="bg-ui-surface rounded-card shadow-card overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-raised">
      <div className="relative w-full h-40 bg-ui-border">
        <SafeImage
          src={`${product.image}?w=400&q=80`}
          alt={product.name}
          className="w-full h-full object-cover"
          fallbackClassName="w-full h-full"
        />
        {!product.inStock && (
          <div className="absolute inset-0 bg-brand-secondary/50 flex items-center justify-center">
            <span className="text-white font-semibold text-sm bg-brand-secondary/80 px-3 py-1 rounded-pill">
              Out of stock
            </span>
          </div>
        )}
        {product.isPopular && product.inStock && (
          <span className="absolute top-2 left-2 bg-brand-accent text-brand-secondary text-xs font-semibold px-2 py-0.5 rounded-pill">
            Popular
          </span>
        )}
      </div>

      <div className="p-3">
        <h3 className="text-sm font-semibold text-brand-secondary truncate mb-1">
          {product.name}
        </h3>

        <div className="flex items-center gap-3 mb-2">
          <span className="flex items-center gap-1 text-xs text-ui-muted">
            <Star size={20} strokeWidth={1.5} className="text-brand-accent fill-brand-accent w-3.5 h-3.5" />
            {product.rating}
            <span className="text-ui-muted">({product.reviewCount})</span>
          </span>
          <span className="flex items-center gap-1 text-xs text-ui-muted">
            <Clock size={20} strokeWidth={1.5} className="w-3.5 h-3.5" />
            {product.deliveryTime} min
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-brand-secondary">
            {location ? (
              formatCurrency(product.price)
            ) : (
              <span className="text-xs text-brand-primary font-medium flex items-center gap-1">
                <Lock size={12} />
                Set location for price
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!product.inStock}
            aria-label={`Add ${product.name} to cart`}
            className={`
              px-3 py-1.5 text-xs font-semibold rounded-card
              transition-all duration-200 active:scale-95
              focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2
              flex items-center gap-1
              ${
                product.inStock
                  ? 'bg-brand-primary text-white hover:bg-brand-primary/90'
                  : 'bg-ui-border text-ui-muted cursor-not-allowed'
              }
            `}
          >
            {!isAuthenticated && product.inStock && <Lock size={12} className="opacity-70" />}
            {product.inStock ? 'Add to Cart' : 'Out of stock'}
          </button>
        </div>
      </div>
    </article>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
