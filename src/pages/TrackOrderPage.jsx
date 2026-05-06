import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, ChefHat, Truck, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import * as orderService from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';

const STATUS_STEPS = [
  { id: 'PENDING', label: 'Order Placed', icon: Package },
  { id: 'CONFIRMED', label: 'Confirmed', icon: Package },
  { id: 'PREPARING', label: 'Preparing', icon: ChefHat },
  { id: 'OUT_FOR_DELIVERY', label: 'On the Way', icon: Truck },
  { id: 'DELIVERED', label: 'Delivered', icon: CheckCircle },
];

const TrackOrderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await orderService.getOrderById(id);
        if (!data) throw new Error('Order not found');
        setOrder(data);
      } catch (err) {
        setError(err.message || 'Failed to load order tracking details.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchOrder();
    
    // Optional: Add polling to update status automatically every 30 seconds
    const intervalId = setInterval(fetchOrder, 30000);
    return () => clearInterval(intervalId);
  }, [id]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-[60vh]">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error || !order) {
    return (
      <Layout>
        <div className="max-w-md mx-auto py-12 px-4 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-brand-secondary mb-2">Order Not Found</h1>
          <p className="text-ui-muted mb-8">{error}</p>
          <Button variant="primary" onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </div>
      </Layout>
    );
  }

  const currentStatusIndex = STATUS_STEPS.findIndex(s => s.id === order.status);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-8 px-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-ui-muted hover:text-brand-primary transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <div className="bg-ui-surface rounded-panel p-6 shadow-card mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-ui-border pb-4 gap-4">
            <div>
              <h1 className="text-xl font-bold text-brand-secondary">
                Order #{order.id?.slice(0, 8) || order.orderId?.slice(0, 8)}
              </h1>
              <p className="text-sm text-ui-muted mt-1">
                Placed on {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-ui-muted">Estimated Delivery</p>
              <p className="text-lg font-bold text-brand-primary">
                {order.estimatedTime || order.estimatedDelivery || 'Calculating...'}
              </p>
            </div>
          </div>

          {/* Tracking Progress */}
          <div className="py-6">
            {isCancelled ? (
              <div className="flex flex-col items-center justify-center text-red-500 py-8 border-2 border-red-100 rounded-xl bg-red-50">
                <AlertCircle size={48} className="mb-4" />
                <h3 className="text-xl font-bold mb-2">Order Cancelled</h3>
                <p className="text-sm text-red-600/80">This order has been cancelled.</p>
              </div>
            ) : (
              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute top-6 left-0 right-0 h-1 bg-ui-border rounded-full hidden sm:block" />
                
                <div className="absolute top-6 left-0 h-1 bg-state-success rounded-full transition-all duration-500 hidden sm:block"
                     style={{ 
                       width: currentStatusIndex > 0 ? `${(currentStatusIndex / (STATUS_STEPS.length - 1)) * 100}%` : '0%' 
                     }} 
                />

                <div className="flex flex-col sm:flex-row justify-between relative z-10 gap-6 sm:gap-0">
                  {STATUS_STEPS.map((step, index) => {
                    const isCompleted = currentStatusIndex >= index;
                    const isCurrent = currentStatusIndex === index;
                    const Icon = step.icon;

                    return (
                      <div key={step.id} className="flex sm:flex-col items-center gap-4 sm:gap-2">
                        <div className={`
                          w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300
                          ${isCompleted ? 'bg-state-success text-white' : 'bg-ui-border text-ui-muted'}
                          ${isCurrent ? 'ring-4 ring-state-success/20 shadow-lg' : ''}
                        `}>
                          <Icon size={24} strokeWidth={isCurrent ? 2 : 1.5} />
                        </div>
                        <div className="sm:text-center">
                          <p className={`font-medium ${isCurrent ? 'text-brand-secondary' : 'text-ui-muted'}`}>
                            {step.label}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-ui-surface rounded-panel p-6 shadow-card">
          <h2 className="font-bold text-brand-secondary mb-4 pb-2 border-b border-ui-border">
            Order Details
          </h2>
          <div className="space-y-4">
            {order.items?.map((item, index) => (
              <div key={index} className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="bg-brand-primary/10 text-brand-primary font-medium px-2 py-1 rounded text-sm">
                    {item.quantity}x
                  </span>
                  <span className="text-ui-muted">{item.product?.name || item.name}</span>
                </div>
                <span className="font-medium text-brand-secondary">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
            
            <div className="border-t border-ui-border mt-4 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-ui-muted">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-ui-muted">
                <span>Sales Tax (18%)</span>
                <span>{formatCurrency(order.taxTotal ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm text-ui-muted">
                <span>Delivery Fee</span>
                <span>{formatCurrency(order.deliveryFee ?? 0)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-brand-secondary pt-2 border-t border-ui-border">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TrackOrderPage;
