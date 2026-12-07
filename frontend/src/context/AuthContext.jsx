import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getAuthToken, setAuthToken, isAdminPath } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [customerUser, setCustomerUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSessions = async () => {
    const adminToken = getAuthToken('admin');
    const customerToken = getAuthToken('customer');

    await Promise.all([
      adminToken
        ? authService
            .getMe('admin')
            .then((res) => setAdminUser(res.data.user))
            .catch(() => {
              setAuthToken(null, 'admin');
              setAdminUser(null);
            })
        : Promise.resolve(),
      customerToken
        ? authService
            .getMe('customer')
            .then((res) => {
              setCustomerUser(res.data.user);
              setSubscription(res.data.subscription);
            })
            .catch(() => {
              setAuthToken(null, 'customer');
              setCustomerUser(null);
              setSubscription(null);
            })
        : Promise.resolve(),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const login = async (credentials, scope = isAdminPath() ? 'admin' : 'customer') => {
    const res = await authService.login(credentials);
    setAuthToken(res.data.token, scope);
    if (scope === 'admin') {
      setAdminUser(res.data.user);
    } else {
      setCustomerUser(res.data.user);
      setSubscription(res.data.subscription);
    }
    return res;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    setAuthToken(res.data.token, 'customer');
    setCustomerUser(res.data.user);
    setSubscription(res.data.subscription);
    return res;
  };

  const logout = (scope = isAdminPath() ? 'admin' : 'customer') => {
    setAuthToken(null, scope);
    if (scope === 'admin') {
      setAdminUser(null);
    } else {
      setCustomerUser(null);
      setSubscription(null);
    }
  };

  const activeIsAdmin = isAdminPath();
  const user = activeIsAdmin ? adminUser : customerUser;

  return (
    <AuthContext.Provider
      value={{
        user,
        adminUser,
        customerUser,
        subscription,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshProfile: loadSessions,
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
