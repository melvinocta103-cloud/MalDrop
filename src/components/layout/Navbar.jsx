import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, MapPin, User } from 'lucide-react';
import useCart from '../../hooks/useCart';
import useAuth from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import logo from '../../assets/logo.svg';

const Navbar = () => {
  const { cartCount } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const { storeName, estimatedTime, clearLocation } = useLocation();

  return (
    <nav className="sticky top-0 z-50 bg-ui-surface/95 backdrop-blur-sm border-b border-ui-border">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex-shrink-0" aria-label="MalDrop Home">
          <img src={logo} alt="MalDrop" className="h-8 md:h-10 w-auto" />
        </Link>

        <div className="hidden sm:flex items-center gap-3">
          <button
            onClick={clearLocation}
            className="flex items-center gap-1.5 text-sm text-ui-muted hover:text-brand-primary transition-colors cursor-pointer"
            aria-label="Change delivery location"
          >
            <MapPin size={20} strokeWidth={1.5} className="w-4 h-4 text-brand-primary" />
            <span className="font-medium max-w-[120px] truncate">{storeName || 'Set location'} ▾</span>
          </button>
          {estimatedTime && (
            <div className="bg-state-success/10 text-state-success px-2 py-0.5 rounded text-xs font-bold border border-state-success/20">
              {estimatedTime}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {!isAuthenticated ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/login" className="text-sm font-bold text-brand-secondary hover:text-brand-primary transition-colors">
                Log In
              </Link>
              <Link to="/register" className="text-sm font-bold bg-brand-primary text-white px-3 sm:px-4 py-1.5 rounded-pill hover:opacity-90 transition-opacity">
                Sign Up
              </Link>
            </div>
          ) : (
            <button 
              onClick={logout}
              className="flex items-center gap-1.5 sm:gap-2 bg-brand-primary/10 hover:bg-brand-primary/20 px-2.5 sm:px-3 py-1.5 rounded-pill transition-colors"
              title="Click to logout"
            >
              <User size={16} className="text-brand-primary" />
              <span className="text-sm font-bold text-brand-primary max-w-[60px] sm:max-w-[80px] truncate">
                {user?.name?.split(' ')[0] || 'User'}
              </span>
            </button>
          )}

          <Link
            to="/cart"
            className="relative p-2 text-brand-secondary hover:text-brand-primary transition-colors
                       focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 rounded-card"
            aria-label={`${cartCount} items in cart`}
          >
            <ShoppingCart size={20} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span
                key={cartCount}
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center
                           bg-brand-primary text-white text-[10px] font-bold rounded-pill px-1
                           animate-bounce-in"
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
