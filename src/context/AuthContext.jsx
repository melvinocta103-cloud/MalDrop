// FILE: src/context/AuthContext.jsx
import { createContext, useState, useCallback, useEffect, useMemo } from 'react';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, rehydrate session using HttpOnly cookie + stored user info
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = await authService.hydrate();
        const storedUser = authService.getStoredUser();
        
        if (token && storedUser) {
          setUser(storedUser);
        } else {
          authService.logout(); // clear any stale user data
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const sendOtp = useCallback(async (phone) => {
    return authService.sendOtp(phone);
  }, []);

  const verifyOtp = useCallback(async ({ phone, otp, name }) => {
    const result = await authService.verifyOtp({ phone, otp, name });
    setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const isAuthenticated = !!user;

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      sendOtp,
      verifyOtp,
      logout,
    }),
    [user, isAuthenticated, isLoading, sendOtp, verifyOtp, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
