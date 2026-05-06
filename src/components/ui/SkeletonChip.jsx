// FILE: src/components/ui/SkeletonChip.jsx
import React, { memo } from 'react';

const SkeletonChip = memo(() => {
  return (
    <div className="h-8 w-20 bg-ui-border rounded-pill animate-pulse flex-shrink-0" />
  );
});

SkeletonChip.displayName = 'SkeletonChip';

export default SkeletonChip;
