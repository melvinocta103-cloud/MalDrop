import React, { createContext, useState, useEffect, useCallback } from 'react';
import { checkServiceability } from '../services/storeService';
import { LOCATION_STORAGE_KEY } from '../config/constants';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [storeId, setStoreId] = useState(null);
  const [isServiceable, setIsServiceable] = useState(null);
  const [estimatedTime, setEstimatedTime] = useState(null);
  const [storeName, setStoreName] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const updateLocation = useCallback(async (lat, lng) => {
    setIsLoading(true);
    try {
      const result = await checkServiceability(lat, lng);
      setLocation({ lat, lng });
      setIsServiceable(result.isServiceable);
      setStoreId(result.storeId);
      setEstimatedTime(result.estimatedTime);
      setStoreName(result.storeName);
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify({ lat, lng }));
    } catch (error) {
      console.error('Failed to update location', error);
      setIsServiceable(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearLocation = useCallback(() => {
    setLocation(null);
    setStoreId(null);
    setIsServiceable(null);
    setEstimatedTime(null);
    setStoreName(null);
    localStorage.removeItem(LOCATION_STORAGE_KEY);
  }, []);

  useEffect(() => {
    const savedLocation = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (savedLocation) {
      try {
        const parsed = JSON.parse(savedLocation);
        updateLocation(parsed.lat, parsed.lng);
      } catch (e) {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, [updateLocation]);

  return (
    <LocationContext.Provider
      value={{
        location,
        storeId,
        isServiceable,
        estimatedTime,
        storeName,
        isLoading,
        updateLocation,
        clearLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

