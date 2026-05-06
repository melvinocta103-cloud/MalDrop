// FILE: src/components/ui/SkeletonText.jsx
import React, { memo } from 'react';

const SkeletonText = memo(({ lines = 1, className = '' }) => {
  const lineArray = Array.from({ length: lines });

  return (
    <div className={`space-y-2 ${className}`}>
      {lineArray.map((_, i) => (
        <div
          key={i}
          className={`h-4 bg-ui-border rounded-sm animate-pulse ${
            i === lineArray.length - 1 && lines > 1 ? 'w-[60%]' : 'w-full'
          }`}
        />
      ))}
    </div>
  );
});

SkeletonText.displayName = 'SkeletonText';

export default SkeletonText;
