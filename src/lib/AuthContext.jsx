import React, { createContext, useState, useContext, useEffect } from 'react';
import { authApi } from '@/api/authApi';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [lastOtpCode, setLastOtpCode] = useState('');

  useEffect(() => {
    checkUserAuth();
  }, []);

  const checkUserAuth = async () => {
    try {
      setIsLoadingAuth(true);
      const { user: currentUser } = await authApi.me();
      setUser(currentUser);
      setIsAuthenticated(true);
      setAuthError(null);
      return currentUser;
    } catch {
      setUser(null);
      setIsAuthenticated(false);
      return null;
    } finally {
      setIsLoadingAuth(false);
      setAuthChecked(true);
    }
  };

  const checkPhone = async (phone) => authApi.checkPhone(phone);

  const registerLocalUser = async (formData) => {
    const result = await authApi.registerStart(formData);
    setLastOtpCode(result.devOtpCode || '');
    return result;
  };

  const verifyOtp = async ({ phone, otpCode }) => {
    const { user: verifiedUser } = await authApi.registerVerify({ phone, otpCode });
    setUser(verifiedUser);
    setIsAuthenticated(true);
    setAuthError(null);
    return verifiedUser;
  };

  const resendOtp = async (phone, purpose = 'register') => {
    const result = await authApi.resendOtp({ phone, purpose });
    setLastOtpCode(result.devOtpCode || '');
    return result;
  };

  const loginLocalUser = async ({ phone, password }) => {
    const { user: loggedInUser } = await authApi.login({ phone, password });
    setUser(loggedInUser);
    setIsAuthenticated(true);
    setAuthError(null);
    return loggedInUser;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(user?.role) && user?.adminActive !== false;
  const isSuperAdmin = user?.role === 'SUPER_ADMIN' && user?.adminActive !== false;

  const navigateToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isAdmin,
      isSuperAdmin,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings: null,
      authChecked,
      lastOtpCode,
      checkPhone,
      registerLocalUser,
      verifyOtp,
      resendOtp,
      loginLocalUser,
      logout,
      navigateToLogin,
      checkUserAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
