import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('qc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncUser = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem('qc_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('qc_user');
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('qc_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.getMe();
      syncUser(data.user);
      setVendor(data.vendor || null);
    } catch {
      localStorage.removeItem('qc_token');
      syncUser(null);
      setVendor(null);
    } finally {
      setLoading(false);
    }
  }, [syncUser]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('qc_token', data.token);
    syncUser(data.user);
    setVendor(data.vendor || null);
    return data;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    localStorage.setItem('qc_token', data.token);
    syncUser(data.user);
    setVendor(data.vendor || null);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('qc_token');
    syncUser(null);
    setVendor(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        vendor,
        loading,
        login,
        register,
        logout,
        refreshMe,
        setUser: syncUser,
        setVendor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
