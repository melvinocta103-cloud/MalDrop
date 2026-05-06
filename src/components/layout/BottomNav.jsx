import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, ClipboardList, ShoppingCart } from 'lucide-react';
import useCart from '../../hooks/useCart';

const tabs = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/products', label: 'Categories', icon: Grid3X3 },
  { path: '/orders', label: 'Orders', icon: ClipboardList },
  { path: '/cart', label: 'Cart', icon: ShoppingCart },
];

const BottomNav = () => {
  const location = useLocation();
  const { cartCount } = useCart();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-ui-surface border-t border-ui-border md:hidden">
      <div className="flex items-center justify-around h-14">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`
                relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full
                transition-colors duration-200
                focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-inset
                ${isActive ? 'text-brand-primary' : 'text-ui-muted'}
              `}
              aria-label={
                tab.label === 'Cart'
                  ? `${tab.label} - ${cartCount} items`
                  : tab.label
              }
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 bg-brand-primary rounded-b-full" />
              )}
              <span className="relative">
                <Icon size={20} strokeWidth={1.5} />
                {tab.label === 'Cart' && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[14px] h-[14px] flex items-center justify-center
                                   bg-brand-primary text-white text-[8px] font-bold rounded-pill px-0.5">
                    {cartCount}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
