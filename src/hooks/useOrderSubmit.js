// FILE: src/hooks/useOrderSubmit.js
import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createOrder } from '../services/orderService';
import useCart from './useCart';
import { useLocation } from './useLocation';

const sanitizeField = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';

const sanitizePhone = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, '') : '';

const useOrderSubmit = ({ onSuccess } = {}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const { items, clearCart } = useCart();
  const { storeId, location } = useLocation();
  const controllerRef = useRef(null);
  const mountedRef = useRef(true);
  const navigate = useNavigate();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
    };
  }, []);

  const clearSubmitError = useCallback(() => {
    setSubmitError(null);
  }, []);

  const submit = useCallback(
    async (rawFormData) => {
      if (isSubmitting) return;

      // Sanitize before validation — normalise whitespace, strip phone formatting artefacts
      const formData = {
        fullName: sanitizeField(rawFormData.fullName),
        phone:    sanitizePhone(rawFormData.phone),
        address:  sanitizeField(rawFormData.address),
        landmark: sanitizeField(rawFormData.landmark),
        payment:  rawFormData.payment,
      };

      if (controllerRef.current) {
        controllerRef.current.abort();
      }

      const controller = new AbortController();
      controllerRef.current = controller;

      setIsSubmitting(true);
      setSubmitError(null);

      const orderPayload = {
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        customer: {
          fullName: formData.fullName,
          phone: formData.phone,
          address: formData.address,
          landmark: formData.landmark,
        },
        paymentMethod: formData.payment || 'cash',
        storeId,
        lat: location?.lat,
        lng: location?.lng,
      };

      try {
        const result = await createOrder(orderPayload, controller.signal);

        if (!mountedRef.current) return;

        sessionStorage.setItem('maldrop_order', result.orderId);
        sessionStorage.setItem('maldrop_order_data', JSON.stringify(result));
        clearCart();

        if (onSuccess) {
          onSuccess(result.orderId);
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        if (!mountedRef.current) return;

        // Surface backend errors properly instead of generic messages
        const errorInfo = handleOrderError(error, navigate);
        setSubmitError(errorInfo);
      } finally {
        if (mountedRef.current) {
          setIsSubmitting(false);
        }
      }
    },
    [isSubmitting, items, clearCart, onSuccess, navigate, storeId, location]
  );

  return { submit, isSubmitting, submitError, clearSubmitError };
};

/**
 * Produce a structured error object from backend responses.
 * Handles network errors (0), auth errors (401), validation (400/422),
 * and server errors (5xx) with actionable user-facing messages.
 */
function handleOrderError(error, navigate) {
  // Network failure
  if (error.status === 0) {
    return {
      message: 'No internet connection. Please check your network and try again.',
      fields: null,
    };
  }

  // Auth error — redirect to login
  if (error.status === 401) {
    if (navigate) {
      navigate('/login', { state: { returnTo: '/checkout' } });
    }
    return {
      message: 'Please log in to place an order.',
      fields: null,
    };
  }

  // Forbidden
  if (error.status === 403) {
    return {
      message: 'You do not have permission to perform this action.',
      fields: null,
    };
  }

  // Validation errors — show field-level details
  if (error.status === 422 || error.status === 400) {
    return {
      message: error.message || 'Please check your details and try again.',
      fields: error.fields || null,
    };
  }

  // Server errors
  if (error.status >= 500) {
    return {
      message: 'Our servers are having issues. Please try again in a moment.',
      fields: null,
    };
  }

  // Fallback — use the backend's actual error message if available
  return {
    message: error.message || 'Something went wrong. Please try again.',
    fields: error.fields || null,
  };
}

export default useOrderSubmit;
