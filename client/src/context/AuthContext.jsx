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
  const [loading, setLoading] = useState(true);

  const syncUser = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem('qc_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('qc_user');
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('qc_token');
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    authAPI
      .getMe()
      .then(({ data }) => {
        if (!cancelled) syncUser(data.user);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem('qc_token');
          syncUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [syncUser]);

  const login = useCallback(
    async (credentials) => {
      const { data } = await authAPI.login(credentials);
      localStorage.setItem('qc_token', data.token);
      syncUser(data.user);
      return data;
    },
    [syncUser]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await authAPI.register(payload);
      localStorage.setItem('qc_token', data.token);
      syncUser(data.user);
      return data;
    },
    [syncUser]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('qc_token');
    syncUser(null);
  }, [syncUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        setUser: syncUser,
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
