// FILE: src/context/ToastContext.jsx
import { createContext, useState, useCallback, useRef, useEffect } from 'react';
import env from '../config/env';

export const ToastContext = createContext(null);

let toastIdCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    ({ type, message, duration, action }) => {
      const id = `toast-${++toastIdCounter}`;
      const toastDuration = duration || env.toastDuration;

      const toast = { id, type, message, duration: toastDuration, action };

      setToasts((prev) => {
        const next = [...prev, toast];
        if (next.length > 3) {
          const removed = next[0];
          const timer = timersRef.current.get(removed.id);
          if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(removed.id);
          }
          return next.slice(1);
        }
        return next;
      });

      const timer = setTimeout(() => {
        removeToast(id);
      }, toastDuration);
      timersRef.current.set(id, timer);

      return id;
    },
    [removeToast]
  );

  useEffect(() => {
    const currentTimers = timersRef.current;
    return () => {
      currentTimers.forEach((timer) => clearTimeout(timer));
      currentTimers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};
