import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="bg-ui-surface rounded-card shadow-card overflow-hidden animate-pulse">
      <div className="w-full h-40 bg-ui-border" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-ui-border rounded-card w-3/4" />
        <div className="h-3 bg-ui-border rounded-card w-1/2" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-5 bg-ui-border rounded-card w-20" />
          <div className="h-8 bg-ui-border rounded-card w-24" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
