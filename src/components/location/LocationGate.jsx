import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Navigation, Search } from 'lucide-react';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import NotifyMeModal from './NotifyMeModal';
import { useLocation } from '../../hooks/useLocation';
import { DEFAULT_COORDINATES } from '../../config/constants';

const MOCK_AREAS = [
  { name: 'Muniki', lat: 4.8517, lng: 31.5825 },
  { name: 'Juba Town', lat: 4.8500, lng: 31.6000 },
  { name: 'Kator', lat: 4.8400, lng: 31.5900 },
  { name: 'Custom Market', lat: 4.8550, lng: 31.5700 },
  { name: 'Gudele', lat: 4.8600, lng: 31.5500 },
];

const LocationGate = ({ children }) => {
  const { location, isServiceable, isLoading, updateLocation } = useLocation();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [error, setError] = useState('');
  const [isDismissed, setIsDismissed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const modalRef = useRef(null);

  const requestLocation = () => {
    setIsGettingLocation(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateLocation(position.coords.latitude, position.coords.longitude);
        setIsGettingLocation(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setError('Unable to retrieve your location. Please allow access or try manual entry.');
        setIsGettingLocation(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const useDefaultLocation = () => {
    updateLocation(DEFAULT_COORDINATES.lat, DEFAULT_COORDINATES.lng);
  };

  const handleSelectArea = (area) => {
    updateLocation(area.lat, area.lng);
  };

  const filteredAreas = searchQuery.trim() 
    ? MOCK_AREAS.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  // Focus trap for modal overlay
  const handleKeyDown = useCallback((e) => {
    if (e.key !== 'Tab' || !modalRef.current) return;

    const focusable = modalRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }, []);

  // Auto-focus modal when it appears
  useEffect(() => {
    const showOverlay = !location && !isDismissed;
    if (showOverlay && modalRef.current) {
      const firstBtn = modalRef.current.querySelector('button');
      if (firstBtn) firstBtn.focus();
    }
  }, [location, isDismissed]);

  // 1. Loading state (checking localStorage)
  if (isLoading && !location) {
    return (
      <div className="fixed inset-0 bg-ui-surface flex flex-col items-center justify-center z-50">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-brand-secondary font-medium">Checking delivery area...</p>
      </div>
    );
  }

  const showOverlay = !location && !isDismissed;
  const showUnserviceable = location && isServiceable === false;

  return (
    <>
      {/* Location Status Banners/Overlays */}
      {showOverlay && (
        <div
          className="fixed inset-0 bg-brand-secondary/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-[60]"
          onKeyDown={handleKeyDown}
          role="dialog"
          aria-modal="true"
          aria-label="Set your delivery location"
        >
          <div
            ref={modalRef}
            className="bg-white rounded-panel p-8 max-w-md w-full shadow-raised text-center relative overflow-hidden animate-in fade-in zoom-in duration-300"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-brand-primary" />
            <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-10 h-10 text-brand-primary" />
            </div>
            <h1 className="text-2xl font-bold text-brand-secondary mb-3">Set Your Location</h1>
            <p className="text-ui-muted mb-8">
              Browse our catalog as a guest, but set your location to see accurate pricing and availability in your area.
            </p>
            {error && (
              <p className="text-sm text-red-600 mb-4 bg-red-50 px-3 py-2 rounded-card">{error}</p>
            )}
            <div className="space-y-4">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-muted" />
                <input
                  type="text"
                  placeholder="Search your area..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-ui-surface border border-ui-border rounded-card
                             focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-brand-secondary"
                />
                {searchQuery.trim() && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-ui-border rounded-card shadow-lg z-10 max-h-48 overflow-y-auto">
                    {filteredAreas.length > 0 ? (
                      filteredAreas.map((area) => (
                        <button
                          key={area.name}
                          onClick={() => handleSelectArea(area)}
                          className="w-full text-left px-4 py-2 hover:bg-brand-primary/5 text-sm text-brand-secondary focus:bg-brand-primary/10 outline-none"
                        >
                          {area.name}, Juba
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-sm text-ui-muted">No areas found</div>
                    )}
                  </div>
                )}
              </div>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-ui-border"></div>
                <span className="flex-shrink-0 mx-4 text-ui-muted text-sm font-medium">OR</span>
                <div className="flex-grow border-t border-ui-border"></div>
              </div>

              <Button 
                variant="primary" 
                fullWidth 
                size="lg"
                className="flex items-center justify-center gap-2"
                onClick={requestLocation}
                isLoading={isGettingLocation}
              >
                <Navigation size={20} />
                Use Current Location
              </Button>
              <button 
                onClick={() => setIsDismissed(true)}
                className="text-brand-primary text-sm font-semibold hover:underline mt-2"
              >
                Browse Catalog first
              </button>
            </div>
          </div>
        </div>
      )}

      {showUnserviceable && (
        <div className="fixed inset-0 bg-brand-secondary/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-[60]">
          <NotifyMeModal lat={location.lat} lng={location.lng} />
        </div>
      )}

      {/* Main Application */}
      <div className={(showOverlay || showUnserviceable) ? 'blur-[2px] pointer-events-none' : ''}>
        {children}
      </div>
    </>
  );
};

export default LocationGate;
