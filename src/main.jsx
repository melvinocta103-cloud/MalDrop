// FILE: src/main.jsx
import React, { useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import App from './App';
import ErrorBoundary from './ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/ui/ToastContainer';
import useToast from './hooks/useToast';
import useCart from './hooks/useCart';
import './index.css';

const UndoListener = () => {
  const { addItem } = useCart();
  useEffect(() => {
    const handler = (e) => addItem(e.detail);
    window.addEventListener('cart-undo', handler);
    return () => window.removeEventListener('cart-undo', handler);
  }, [addItem]);
  return null;
};

function CartToastBridge({ children }) {
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleItemAdded = useCallback(
    (item) =>
      toast.success(`${item.name} added`, {
        action: { label: 'View cart', onClick: () => navigate('/cart') }
      }),
    [toast, navigate]
  );

  const handleItemRemoved = useCallback(
    (item) =>
      toast.info('Item removed', {
        action: { 
          label: 'Undo', 
          onClick: () => window.dispatchEvent(new CustomEvent('cart-undo', { detail: item })) 
        }
      }),
    [toast]
  );

  return (
    <CartProvider
      onItemAdded={handleItemAdded}
      onItemRemoved={handleItemRemoved}
    >
      <UndoListener />
      {children}
    </CartProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <LocationProvider>
          <AuthProvider>
            <ToastProvider>
              <CartToastBridge>
                <ToastContainer />
                <App />
              </CartToastBridge>
            </ToastProvider>
          </AuthProvider>
        </LocationProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
