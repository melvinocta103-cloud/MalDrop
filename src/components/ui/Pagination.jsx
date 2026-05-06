// FILE: src/components/ui/Pagination.jsx
import React, { memo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

const Pagination = memo(({ page, totalPages, onPageChange, isLoading }) => {
  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-center gap-4 py-4 ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={20} strokeWidth={1.5} className="w-4 h-4" />
      </Button>
      
      <span className="text-sm font-semibold text-brand-secondary">
        Page {page} of {totalPages}
      </span>
      
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight size={20} strokeWidth={1.5} className="w-4 h-4" />
      </Button>
    </div>
  );
});

Pagination.displayName = 'Pagination';

export default Pagination;
