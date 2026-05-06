// FILE: src/components/ui/ErrorFallback.jsx
import React, { memo, useMemo } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

const getErrorMessage = (status) => {
  if (status === 408) return 'Taking too long. Check your connection.';
  if (status === 404) return "This content isn't available right now.";
  if (status >= 500) return 'Something went wrong on our end. Try again.';
  if (status === 0) return 'No connection. Check your network.';
  return "Couldn't load this. Try again.";
};

const ErrorFallback = memo(({ error, onRetry, compact = false }) => {
  const message = useMemo(() => {
    if (!error) return "Couldn't load this. Try again.";
    return getErrorMessage(error.status);
  }, [error]);

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-3 bg-ui-surface border border-ui-border rounded-card p-3 shadow-subtle">
        <div className="flex items-center gap-2 min-w-0">
          <AlertCircle size={20} strokeWidth={1.5} className="text-state-error flex-shrink-0" />
          <p className="text-sm text-brand-secondary font-medium truncate">{message}</p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline focus:outline-none focus:ring-2 focus:ring-brand-primary rounded-sm"
          >
            <RefreshCw size={12} strokeWidth={2} />
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-ui-surface border border-ui-border rounded-panel text-center shadow-subtle">
      <div className="w-12 h-12 rounded-full bg-state-error/10 flex items-center justify-center mb-3">
        <AlertCircle size={24} strokeWidth={1.5} className="text-state-error" />
      </div>
      <p className="text-brand-secondary font-semibold mb-1">{message}</p>
      {error && error.message && error.status !== 0 && error.status !== 404 && error.status !== 408 && error.status < 500 && (
        <p className="text-sm text-ui-muted mb-4">{error.message}</p>
      )}
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-4"
        >
          <RefreshCw size={16} strokeWidth={1.5} className="w-4 h-4" />
          Try Again
        </Button>
      )}
    </div>
  );
});

ErrorFallback.displayName = 'ErrorFallback';

export default ErrorFallback;
