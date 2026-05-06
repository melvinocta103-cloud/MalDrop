import React from 'react';

const Chip = ({ label, isActive, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center px-4 py-2 text-sm font-medium
        rounded-pill whitespace-nowrap transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2
        ${
          isActive
            ? 'bg-brand-primary text-white shadow-subtle'
            : 'bg-ui-surface text-brand-secondary border border-ui-border hover:bg-ui-background'
        }
      `}
    >
      {label}
    </button>
  );
};

export default Chip;
