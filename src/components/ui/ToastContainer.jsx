// FILE: src/components/ui/ToastContainer.jsx
import React, { useContext } from 'react';
import { ToastContext } from '../../context/ToastContext';
import Toast from './Toast';

const ToastContainer = () => {
  const context = useContext(ToastContext);

  if (!context) return null;

  const { toasts, removeToast } = context;

  return (
    <div
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none md:bottom-6 md:right-6 lg:bottom-8 lg:right-8 w-full px-4 md:w-auto md:px-0 items-center md:items-end"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          type={toast.type}
          message={toast.message}
          duration={toast.duration}
          action={toast.action}
          onDismiss={removeToast}
        />
      ))}
    </div>
  );
};

export default ToastContainer;
