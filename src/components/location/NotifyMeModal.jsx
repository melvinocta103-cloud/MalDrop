import React, { useState } from 'react';
import { MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import Button from '../ui/Button';
import { notifyMe } from '../../services/storeService';
import { useLocation } from '../../hooks/useLocation';

const NotifyMeModal = ({ onRetry, lat, lng }) => {
  const { clearLocation } = useLocation();
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone) return;
    
    setStatus('loading');
    try {
      await notifyMe({ lat, lng, phone });
      setStatus('success');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  const handleRetry = () => {
    clearLocation();
    if (onRetry) onRetry();
  };

  if (status === 'success') {
    return (
      <div className="bg-white rounded-panel p-6 max-w-md w-full shadow-card text-center">
        <CheckCircle className="w-16 h-16 text-state-success mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-brand-secondary mb-2">We've got it!</h2>
        <p className="text-ui-muted mb-6">
          We will notify you at {phone} as soon as MalDrop becomes available in your area.
        </p>
        <Button variant="primary" fullWidth onClick={handleRetry}>
          Try Another Location
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-panel p-6 max-w-md w-full shadow-card text-center relative z-50 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-brand-primary" />
      <MapPin className="w-16 h-16 text-brand-primary mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-brand-secondary mb-2">Not in your area yet!</h2>
      <p className="text-ui-muted mb-6">
        We are expanding fast! Leave your number and we'll let you know when we arrive at your location.
      </p>

      {status === 'error' && (
        <div className="bg-red-50 text-red-500 p-3 rounded-lg flex items-center gap-2 mb-4 text-sm">
          <AlertCircle size={16} />
          <span>Something went wrong. Please try again.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="tel"
          placeholder="Enter your phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full p-3 rounded-lg border border-ui-border focus:ring-2 focus:ring-brand-primary outline-none"
          required
        />
        <Button variant="primary" fullWidth type="submit" isLoading={status === 'loading'} disabled={!phone}>
          Notify Me
        </Button>
      </form>
      
      <button 
        onClick={handleRetry}
        className="mt-4 text-brand-primary font-medium hover:underline text-sm"
      >
        Use a different location
      </button>
    </div>
  );
};

export default NotifyMeModal;
