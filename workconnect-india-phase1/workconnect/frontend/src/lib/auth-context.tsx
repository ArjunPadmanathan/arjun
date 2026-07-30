'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { AuthUser, AuthResponse } from '@/types';
import { api, setTokens, getTokens } from './api';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  signup: (input: { fullName: string; phone: string; password: string; role: 'CUSTOMER' | 'WORKER' }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tokens = getTokens();
    if (!tokens) {
      setLoading(false);
      return;
    }
    api<AuthUser>('/users/me')
      .then(setUser)
      .catch(() => setTokens(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    const res = await api<AuthResponse>('/auth/login', { method: 'POST', body: { phone, password }, auth: false });
    setTokens({ accessToken: res.accessToken, refreshToken: res.refreshToken });
    setUser(res.user);
  }, []);

  const signup = useCallback(
    async (input: { fullName: string; phone: string; password: string; role: 'CUSTOMER' | 'WORKER' }) => {
      const res = await api<AuthResponse>('/auth/signup', { method: 'POST', body: input, auth: false });
      setTokens({ accessToken: res.accessToken, refreshToken: res.refreshToken });
      setUser(res.user);
    },
    [],
  );

  const logout = useCallback(async () => {
    const tokens = getTokens();
    if (tokens) {
      await api('/auth/logout', { method: 'POST', body: { refreshToken: tokens.refreshToken } }).catch(() => {});
    }
    setTokens(null);
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, loading, login, signup, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
