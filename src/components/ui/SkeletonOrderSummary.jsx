// FILE: src/components/ui/SkeletonOrderSummary.jsx
import React, { memo } from 'react';

const SkeletonOrderSummary = memo(() => {
  return (
    <div className="bg-ui-surface rounded-panel p-4 shadow-card">
      <div className="h-6 w-32 bg-ui-border rounded-sm animate-pulse mb-6" />

      <div className="space-y-4 mb-6">
        {[1, 2].map((i) => (
          <div key={i} className="flex gap-3">
            <div className="w-16 h-16 rounded-card bg-ui-border animate-pulse flex-shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-4 w-3/4 bg-ui-border rounded-sm animate-pulse" />
              <div className="h-4 w-1/4 bg-ui-border rounded-sm animate-pulse" />
            </div>
            <div className="w-12 h-6 bg-ui-border rounded-sm animate-pulse mt-1" />
          </div>
        ))}
      </div>

      <div className="h-px bg-ui-border w-full mb-4" />

      <div className="space-y-3 mb-6">
        <div className="flex justify-between">
          <div className="h-4 w-16 bg-ui-border rounded-sm animate-pulse" />
          <div className="h-4 w-20 bg-ui-border rounded-sm animate-pulse" />
        </div>
        <div className="flex justify-between">
          <div className="h-4 w-24 bg-ui-border rounded-sm animate-pulse" />
          <div className="h-4 w-16 bg-ui-border rounded-sm animate-pulse" />
        </div>
      </div>

      <div className="h-px bg-ui-border w-full mb-4" />

      <div className="flex justify-between items-center bg-ui-background p-3 rounded-card">
        <div className="h-5 w-12 bg-ui-border rounded-sm animate-pulse" />
        <div className="h-6 w-24 bg-ui-border rounded-sm animate-pulse" />
      </div>
    </div>
  );
});

SkeletonOrderSummary.displayName = 'SkeletonOrderSummary';

export default SkeletonOrderSummary;
