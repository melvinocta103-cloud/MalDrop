import React from 'react';
import { Truck } from 'lucide-react';
import useCart from '../../hooks/useCart';
import Badge from '../ui/Badge';
import Divider from '../ui/Divider';
import { formatCurrency } from '../../utils/formatCurrency';

const OrderSummary = () => {
  const { cartSubtotal, deliveryFee, cartTax, hasFreeDelivery, cartTotal } = useCart();

  return (
    <div className="bg-ui-surface rounded-panel p-4 shadow-card">
      <h3 className="text-lg font-semibold text-brand-secondary mb-4">
        Order Summary
      </h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ui-muted">Subtotal</span>
          <span className="font-medium text-brand-secondary">
            {formatCurrency(cartSubtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-ui-muted">
            <Truck size={20} strokeWidth={1.5} className="w-4 h-4" />
            Delivery Fee
          </span>
          <span className="font-medium text-brand-secondary">
            {hasFreeDelivery ? (
              <Badge variant="success">Free</Badge>
            ) : (
              formatCurrency(deliveryFee)
            )}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-ui-muted">Sales Tax (18%)</span>
          <span className="font-medium text-brand-secondary">
            {formatCurrency(cartTax)}
          </span>
        </div>

        {!hasFreeDelivery && cartSubtotal > 0 && (
          <p className="text-xs text-ui-muted bg-brand-accent/10 px-3 py-2 rounded-card">
            Add {formatCurrency(5000 - cartSubtotal)} more for free delivery!
          </p>
        )}
      </div>

      <Divider />

      <div className="flex items-center justify-between">
        <span className="text-base font-bold text-brand-secondary">Total</span>
        <span className="text-xl font-bold text-brand-primary">
          {formatCurrency(cartTotal)}
        </span>
      </div>
    </div>
  );
};

export default OrderSummary;
