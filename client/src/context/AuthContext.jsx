import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('kk_token'));

  // Restore session on page load
  useEffect(() => {
    if (!localStorage.getItem('kk_token')) return;
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem('kk_token'))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = useCallback(async (path, body) => {
    const { data } = await api.post(path, body);
    localStorage.setItem('kk_token', data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const login = (email, password) => authenticate('/auth/login', { email, password });
  const register = (name, email, password) => authenticate('/auth/register', { name, email, password });
  const logout = () => { localStorage.removeItem('kk_token'); setUser(null); };

  return <AuthCtx.Provider value={{ user, loading, login, register, logout, setUser, isAdmin: user?.role === 'admin' }}>{children}</AuthCtx.Provider>;
}
