import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ChevronRight, ClipboardList } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { formatCurrency } from '../utils/formatCurrency';
import * as api from '../services/api';
import env from '../config/env';

const ORDERS_STORAGE_KEY = 'maldrop_orders_history';

const OrdersPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (env.isMockEnabled) {
          // In mock mode, reconstruct from sessionStorage
          const lastOrder = sessionStorage.getItem('maldrop_order_data');
          const history = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');

          if (lastOrder) {
            const parsed = JSON.parse(lastOrder);
            const exists = history.some(
              (o) => (o.orderId || o.id) === (parsed.orderId || parsed.id)
            );
            if (!exists) {
              history.unshift(parsed);
              localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(history));
            }
          }

          setOrders(history);
        } else {
          const data = await api.get('/orders/me');
          setOrders(Array.isArray(data) ? data : data?.data || []);
        }
      } catch (err) {
        if (err.status === 401) {
          navigate('/login', { state: { returnTo: '/orders' } });
          return;
        }
        setError(err.message || 'Failed to load orders.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'DELIVERED': return 'bg-state-success/10 text-state-success';
      case 'CANCELLED': return 'bg-red-100 text-red-600';
      case 'OUT_FOR_DELIVERY': return 'bg-blue-100 text-blue-600';
      case 'PREPARING': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-brand-primary/10 text-brand-primary';
    }
  };

  const formatStatus = (status) => {
    if (!status) return 'Processing';
    return status
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase());
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-[60vh]">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-xl font-bold text-brand-secondary mb-6">My Orders</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-card p-4 mb-4">
          <p className="text-sm text-red-700">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      )}

      {orders.length === 0 && !error ? (
        <EmptyState
          icon={ClipboardList}
          heading="No orders yet"
          message="Once you place an order, it will appear here."
          ctaLabel="Browse Products"
          onCta={() => navigate('/products')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const id = order.orderId || order.id;
            const itemCount = order.items?.length || 0;

            return (
              <button
                key={id}
                onClick={() => navigate(`/orders/${id}/track`)}
                className="w-full text-left bg-ui-surface rounded-panel p-4 shadow-card
                           hover:shadow-raised transition-shadow duration-200
                           focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center">
                      <Package size={20} className="text-brand-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-brand-secondary text-sm">
                        Order #{id?.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-ui-muted">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric',
                            })
                          : '—'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-ui-muted" />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-pill ${getStatusColor(order.status)}`}>
                      {formatStatus(order.status)}
                    </span>
                    <span className="text-xs text-ui-muted">
                      {itemCount} item{itemCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <span className="font-bold text-sm text-brand-secondary">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Layout>
  );
};

export default OrdersPage;
