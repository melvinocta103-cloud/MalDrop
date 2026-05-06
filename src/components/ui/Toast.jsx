// FILE: src/components/ui/Toast.jsx
import React, { memo, useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const iconMap = {
  success: <CheckCircle size={20} strokeWidth={1.5} className="text-state-success flex-shrink-0" />,
  error: <XCircle size={20} strokeWidth={1.5} className="text-state-error flex-shrink-0" />,
  warning: <AlertTriangle size={20} strokeWidth={1.5} className="text-state-warning flex-shrink-0" />,
  info: <Info size={20} strokeWidth={1.5} className="text-brand-primary flex-shrink-0" />,
};

const progressMap = {
  success: 'bg-state-success',
  error: 'bg-state-error',
  warning: 'bg-state-warning',
  info: 'bg-brand-primary',
};

const Toast = memo(({ id, type = 'info', message, duration, action, onDismiss }) => {
  const [isExiting, setIsExiting] = useState(false);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      onDismiss(id);
    }, 200); // Wait for exit animation
  };

  return (
    <div
      className={`
        pointer-events-auto relative w-80 max-w-full overflow-hidden rounded-card bg-ui-surface p-4 shadow-raised
        transition-all duration-200 ease-in-out
        ${isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'}
      `}
      role="alert"
    >
      <div className="flex items-start gap-3">
        {iconMap[type]}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-brand-secondary">{message}</p>
          {action && (
            <button
              onClick={() => {
                action.onClick();
                handleDismiss();
              }}
              className="mt-1.5 text-xs font-semibold text-brand-primary hover:underline focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-1 rounded-sm"
            >
              {action.label}
            </button>
          )}
        </div>
        <button
          onClick={handleDismiss}
          aria-label="Dismiss notification"
          className="flex-shrink-0 ml-4 text-ui-muted hover:text-brand-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary rounded-sm"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
      
      {/* Progress bar */}
      <div
        style={{
          animation: `toastProgress ${duration}ms linear forwards`
        }}
        className="absolute bottom-0 left-0 h-0.5 bg-current opacity-30"
      />
    </div>
  );
});

Toast.displayName = 'Toast';

export default Toast;
