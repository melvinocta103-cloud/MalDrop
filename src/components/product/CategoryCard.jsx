import React, { memo } from 'react';

const CategoryCard = memo(({ category, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 bg-ui-surface rounded-card shadow-subtle
                 hover:shadow-card hover:-translate-y-0.5 transition-all duration-200
                 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2
                 min-w-[100px] active:scale-95"
    >
      <span className="text-2xl" role="img" aria-label={category.label}>
        {category.emoji}
      </span>
      <span className="text-sm font-medium text-brand-secondary">
        {category.label}
      </span>
    </button>
  );
});

CategoryCard.displayName = 'CategoryCard';

export default CategoryCard;
