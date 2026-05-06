import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import Layout from '../components/layout/Layout';
import CartItem from '../components/cart/CartItem';
import OrderSummary from '../components/cart/OrderSummary';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import useCart from '../hooks/useCart';

const CartPage = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, cartCount } = useCart();

  if (cartCount === 0) {
    return (
      <Layout>
        <EmptyState
          icon={ShoppingBag}
          heading="Your cart is empty"
          message="Looks like you haven't added anything yet. Start shopping!"
          ctaLabel="Continue Shopping"
          onCta={() => navigate('/')}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-xl font-bold text-brand-secondary mb-4">
        Your Cart ({cartCount} item{cartCount !== 1 ? 's' : ''})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <OrderSummary />
            <div className="mt-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/checkout')}
                className="w-full"
              >
                Proceed to Checkout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CartPage;
