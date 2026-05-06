// FILE: src/components/ui/LoadingSpinner.jsx
import React from 'react';
import { Loader2 } from 'lucide-react';

const SIZES = {
  sm: 16,
  md: 24,
  lg: 32,
};

const LoadingSpinner = ({ size = 24, className = '' }) => {
  const numericSize = typeof size === 'string' ? (SIZES[size] || 24) : size;
  return (
    <div className={className || 'flex items-center justify-center w-full py-12'}>
      <Loader2
        size={numericSize}
        strokeWidth={1.5}
        className="animate-spin text-brand-primary"
      />
    </div>
  );
};

export default LoadingSpinner;
