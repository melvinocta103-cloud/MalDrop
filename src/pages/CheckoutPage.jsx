import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import InputField from '../components/form/InputField';
import RadioGroup from '../components/form/RadioGroup';
import OrderSummary from '../components/cart/OrderSummary';
import Button from '../components/ui/Button';
import ErrorFallback from '../components/ui/ErrorFallback';
import SkeletonOrderSummary from '../components/ui/SkeletonOrderSummary';
import useCart from '../hooks/useCart';
import useOrderSubmit from '../hooks/useOrderSubmit';
import useAuth from '../hooks/useAuth';

const paymentOptions = [
  { value: 'cash', label: 'Cash on Delivery' },
  { value: 'card', label: 'Pay with Card', disabled: true, badge: 'Coming soon' },
  { value: 'mobile', label: 'Pay with Mobile App', disabled: true, badge: 'Coming soon' },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cartCount, items } = useCart();
  const { user } = useAuth();
  const [hasAttempted, setHasAttempted] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const { submit, isSubmitting, submitError, clearSubmitError } = useOrderSubmit({
    onSuccess: () => navigate('/order-success', { replace: true })
  });

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    landmark: '',
  });

  const [payment, setPayment] = useState('cash');
  const [errors, setErrors] = useState({});

  // Pre-fill from auth context once user is available
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    // Simulate short initialization to show skeleton as required
    const timer = setTimeout(() => {
      setIsInitializing(false);
      if (cartCount === 0) {
        navigate('/cart', { replace: true });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [cartCount, navigate]);

  const validate = useCallback(() => {
    const newErrors = {};
    const phoneRegex = /^[0-9+\s\-]{7,15}$/;

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }
    if (!form.phone.trim() || !phoneRegex.test(form.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      newErrors.address = 'Delivery address must be at least 5 characters';
    }
    if (form.landmark.trim() && form.landmark.trim().length < 2) {
      newErrors.landmark = 'Landmark must be at least 2 characters';
    }
    return newErrors;
  }, [form]);

  const handleChange = useCallback((field) => (e) => {
    // trimStart() prevents leading spaces appearing as valid input in real-time;
    // full trim + whitespace normalisation happens in useOrderSubmit on submission
    const value = e.target.value.trimStart();
    setForm((prev) => ({ ...prev, [field]: value }));
    clearSubmitError();
    if (hasAttempted) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }, [hasAttempted, clearSubmitError]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      setHasAttempted(true);

      const validationErrors = validate();
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      submit({ ...form, payment });
    },
    [validate, submit, form, payment]
  );

  return (
    <Layout>
      <h1 className="text-xl font-bold text-brand-secondary mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="bg-ui-surface rounded-panel p-4 shadow-card space-y-4">
              <h2 className="text-lg font-semibold text-brand-secondary">
                Delivery Details
              </h2>
              <InputField
                label="Full Name"
                id="checkout-fullName"
                value={form.fullName}
                onChange={handleChange('fullName')}
                error={errors.fullName}
                placeholder="John Doe"
                disabled={isSubmitting || isInitializing}
                required
              />
              <InputField
                label="Phone Number"
                id="checkout-phone"
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                error={errors.phone}
                placeholder="+211 912 345 678"
                disabled={isSubmitting || isInitializing}
                required
              />
              <InputField
                label="Delivery Address"
                id="checkout-address"
                value={form.address}
                onChange={handleChange('address')}
                error={errors.address}
                placeholder="House 25, Custom Market Area"
                disabled={isSubmitting || isInitializing}
                required
              />
              <InputField
                label="Landmark (optional)"
                id="checkout-landmark"
                value={form.landmark}
                onChange={handleChange('landmark')}
                error={errors.landmark}
                placeholder="Near MTN Tower"
                disabled={isSubmitting || isInitializing}
              />
            </section>

            <section className="bg-ui-surface rounded-panel p-4 shadow-card space-y-4">
              <h2 className="text-lg font-semibold text-brand-secondary">
                Payment Method
              </h2>
              <RadioGroup
                name="payment-method"
                options={paymentOptions.map(opt => ({
                  ...opt,
                  disabled: opt.disabled || isSubmitting || isInitializing
                }))}
                value={payment}
                onChange={setPayment}
              />
            </section>

            {submitError && (
              <div className="bg-red-50 border border-red-200 rounded-card p-4 space-y-2">
                <p className="text-sm text-red-700 font-medium">
                  {typeof submitError === 'string' ? submitError : submitError.message}
                </p>
                {submitError.fields && Object.keys(submitError.fields).length > 0 && (
                  <ul className="list-disc list-inside text-xs text-red-600 space-y-1">
                    {Object.entries(submitError.fields).map(([field, msg]) => (
                      <li key={field}>{msg}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              disabled={isInitializing}
              className="w-full"
            >
              Place Order
            </Button>
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20">
            {isInitializing ? (
              <SkeletonOrderSummary />
            ) : (
              <OrderSummary />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CheckoutPage;
