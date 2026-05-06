import React, { memo, useCallback } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import SafeImage from '../ui/SafeImage';

const CartItem = memo(({ item, onUpdateQuantity, onRemove }) => {
  const handleDecrement = useCallback(() => {
    if (item.quantity <= 1) {
      onRemove(item.id);
    } else {
      onUpdateQuantity(item.id, item.quantity - 1);
    }
  }, [item.id, item.quantity, onUpdateQuantity, onRemove]);

  const handleIncrement = useCallback(() => {
    onUpdateQuantity(item.id, item.quantity + 1);
  }, [item.id, item.quantity, onUpdateQuantity]);

  const handleRemove = useCallback(() => {
    onRemove(item.id);
  }, [item.id, onRemove]);

  return (
    <div className="flex items-center gap-3 bg-ui-surface rounded-card p-3 shadow-subtle">
      <div className="w-16 h-16 rounded-card overflow-hidden flex-shrink-0 bg-ui-border">
        <SafeImage
          src={`${item.image}?w=100&q=80`}
          alt={item.name}
          className="w-full h-full object-cover"
          fallbackClassName="w-full h-full"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-brand-secondary truncate">
          {item.name}
        </h4>
        <p className="text-sm font-bold text-brand-primary mt-0.5">
          {formatCurrency(item.price)}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-ui-background rounded-card">
          <button
            type="button"
            onClick={handleDecrement}
            aria-label={`Decrease quantity of ${item.name}`}
            className="p-1.5 text-brand-secondary hover:text-brand-primary transition-colors
                       focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-1 rounded-card"
          >
            <Minus size={20} strokeWidth={1.5} className="w-4 h-4" />
          </button>
          <span className="w-6 text-center text-sm font-semibold text-brand-secondary">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={handleIncrement}
            aria-label={`Increase quantity of ${item.name}`}
            className="p-1.5 text-brand-secondary hover:text-brand-primary transition-colors
                       focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-1 rounded-card"
          >
            <Plus size={20} strokeWidth={1.5} className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRemove}
          aria-label={`Remove ${item.name} from cart`}
          className="p-1.5 text-ui-muted hover:text-state-error transition-colors
                     focus:outline-none focus:ring-2 focus:ring-state-error focus:ring-offset-1 rounded-card"
        >
          <Trash2 size={20} strokeWidth={1.5} className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
});

CartItem.displayName = 'CartItem';

export default CartItem;
