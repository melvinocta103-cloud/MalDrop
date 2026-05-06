import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';

const OrderSuccessPage = () => {
  const navigate = useNavigate();
  const [orderId, setOrderId] = useState('');
  const [eta, setEta] = useState(null);

  useEffect(() => {
    const storedOrderId = sessionStorage.getItem('maldrop_order');
    if (!storedOrderId) {
      navigate('/', { replace: true });
      return;
    }
    setOrderId(storedOrderId);

    try {
      const orderDataStr = sessionStorage.getItem('maldrop_order_data');
      if (orderDataStr) {
        const orderData = JSON.parse(orderDataStr);
        if (orderData.estimatedDelivery) {
          setEta(orderData.estimatedDelivery);
        }
      }
    } catch (e) {
      console.warn('Failed to parse order data from session storage');
    }
  }, [navigate]);

  if (!orderId) return null;

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        {/* Animated Checkmark */}
        <div className="w-24 h-24 mb-6 rounded-full bg-state-success/10 flex items-center justify-center">
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            className="text-state-success"
          >
            <circle
              cx="24"
              cy="24"
              r="22"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              opacity="0.2"
            />
            <path
              d="M14 24 L21 31 L34 18"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              strokeDasharray="100"
              strokeDashoffset="100"
              className="animate-check-draw"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-brand-secondary mb-2">
          Order Placed! 🎉
        </h1>

        <p className="text-sm text-ui-muted mb-2">
          Your order ID is
        </p>
        <p className="text-lg font-bold text-brand-primary mb-4 bg-brand-primary/5 px-4 py-2 rounded-card tracking-wider">
          #{orderId.slice(0, 8).toUpperCase()}
        </p>

        <p className="text-sm text-ui-muted mb-8 max-w-sm">
          {eta
            ? <>Your order arrives in approximately <strong>{eta}</strong>. </>
            : <>Your order is being prepared. </>
          }
          Sit back and relax while we prepare your delivery.
        </p>


        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate(`/orders/${orderId}/track`)}
          >
            Track Order
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/')}
          >
            <Home size={20} strokeWidth={1.5} className="w-4 h-4" />
            Back to Home
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default OrderSuccessPage;
