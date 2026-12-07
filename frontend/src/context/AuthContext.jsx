import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = async () => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await authService.getMe();
      setUser(res.data.user);
      setSubscription(res.data.subscription);
    } catch {
      setAuthToken(null);
      setUser(null);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    setSubscription(res.data.subscription);
    return res;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    setSubscription(res.data.subscription);
    return res;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    setSubscription(null);
  };

  const refreshProfile = async () => {
    const res = await authService.getMe();
    setUser(res.data.user);
    setSubscription(res.data.subscription);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        subscription,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
