// FILE: src/components/ui/SafeImage.jsx
import React, { useState, memo } from 'react';
import { ImageOff } from 'lucide-react';

const SafeImage = memo(({ src, alt, className = '', fallbackClassName = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-ui-border ${fallbackClassName} ${className}`}
        aria-label="Image failed to load"
      >
        <ImageOff size={24} strokeWidth={1.5} className="text-ui-muted" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setImgError(true)}
      loading="lazy"
    />
  );
});

SafeImage.displayName = 'SafeImage';

export default SafeImage;
