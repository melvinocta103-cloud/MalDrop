import React from 'react';
import Button from './Button';

const EmptyState = ({ icon: Icon, heading, message, ctaLabel, onCta }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {Icon && (
        <div className="w-16 h-16 mb-4 rounded-full bg-ui-background flex items-center justify-center">
          <Icon size={20} strokeWidth={1.5} className="text-ui-muted" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-brand-secondary mb-2">
        {heading}
      </h3>
      <p className="text-sm text-ui-muted mb-6 max-w-sm">{message}</p>
      {ctaLabel && (
        <Button variant="primary" size="md" onClick={onCta}>
          {ctaLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
