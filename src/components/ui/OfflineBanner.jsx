// FILE: src/components/ui/OfflineBanner.jsx
import React, { memo, useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import useNetworkStatus from '../../hooks/useNetworkStatus';

const OfflineBanner = memo(() => {
  const { isOnline, wasOffline } = useNetworkStatus();
  const [showBackOnline, setShowBackOnline] = useState(false);

  useEffect(() => {
    if (isOnline && wasOffline) {
      setShowBackOnline(true);
      const timer = setTimeout(() => {
        setShowBackOnline(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline]);

  if (!isOnline) {
    return (
      <div className="w-full bg-state-warning px-4 py-2 flex items-center justify-center gap-2 text-white shadow-subtle z-40 relative">
        <WifiOff size={20} strokeWidth={1.5} className="flex-shrink-0" />
        <p className="text-sm font-medium">You're offline. Check your connection.</p>
      </div>
    );
  }

  if (showBackOnline) {
    return (
      <div className="w-full bg-state-success px-4 py-2 flex items-center justify-center gap-2 text-white shadow-subtle z-40 relative animate-fade-in">
        <Wifi size={20} strokeWidth={1.5} className="flex-shrink-0" />
        <p className="text-sm font-medium">Back online — you're connected.</p>
      </div>
    );
  }

  return null;
});

OfflineBanner.displayName = 'OfflineBanner';

export default OfflineBanner;
