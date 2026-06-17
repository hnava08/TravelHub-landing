import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMe, login as apiLogin, logout as apiLogout, register as apiRegister } from '../services/api';
import { syncUserPlan } from '../utils/planStorage';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('travelhub_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('travelhub_token'));
  const [bootstrapping, setBootstrapping] = useState(() => Boolean(localStorage.getItem('travelhub_token')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('travelhub_token');
    localStorage.removeItem('travelhub_user');
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((sessionToken, sessionUser) => {
    localStorage.setItem('travelhub_token', sessionToken);
    localStorage.setItem('travelhub_user', JSON.stringify(sessionUser));
    syncUserPlan(sessionUser);
    setToken(sessionToken);
    setUser(sessionUser);
  }, []);

  useEffect(() => {
    if (!token) return;

    let active = true;

    async function validateSession() {
      try {
        const data = await fetchMe();
        if (!active) return;
        persistSession(token, data.usuario);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setBootstrapping(false);
      }
    }

    validateSession();
    return () => {
      active = false;
    };
  }, [token, persistSession, clearSession]);

  const login = useCallback(
    async (credentials) => {
      const data = await apiLogin(credentials);
      persistSession(data.token, data.usuario);
      setBootstrapping(false);
      return data;
    },
    [persistSession],
  );

  const register = useCallback(
    async (payload) => {
      const data = await apiRegister(payload);
      persistSession(data.token, data.usuario);
      setBootstrapping(false);
      return data;
    },
    [persistSession],
  );

  const logout = useCallback(async () => {
    try {
      if (token) await apiLogout();
    } finally {
      clearSession();
      setBootstrapping(false);
    }
  }, [token, clearSession]);

  const refreshSession = useCallback(async () => {
    const data = await fetchMe();
    persistSession(token, data.usuario);
    return data.usuario;
  }, [token, persistSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      bootstrapping,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshSession,
    }),
    [user, token, bootstrapping, login, register, logout, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
