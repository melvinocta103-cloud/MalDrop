import React from 'react';

const variantStyles = {
  success: 'bg-state-success/10 text-state-success',
  warning: 'bg-state-warning/10 text-state-warning',
  error: 'bg-state-error/10 text-state-error',
  neutral: 'bg-ui-background text-ui-muted',
};

const Badge = ({ variant = 'neutral', children }) => {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 text-xs font-medium
        rounded-pill whitespace-nowrap
        ${variantStyles[variant] || variantStyles.neutral}
      `}
    >
      {children}
    </span>
  );
};

export default Badge;
