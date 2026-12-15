'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, type ApiError } from '@/lib/api';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  mfaEnabled: boolean;
  permissions: string[];
}

interface Ctx {
  user: AdminUser | null;
  token: string | null;
  api: <T = unknown>(path: string, init?: RequestInit) => Promise<T>;
  can: (perm: string) => boolean;
  login: (token: string, user: AdminUser) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AdminCtx = createContext<Ctx | null>(null);
// sessionStorage: the token disappears when the tab closes and is never sent automatically (no CSRF surface).
const TOKEN_KEY = 'agency_admin_token';

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
    setToken(null);
    setUser(null);
  }, []);

  const api = useCallback(
    async <T,>(path: string, init: RequestInit = {}) => {
      try {
        return await apiFetch<T>(`/admin${path}`, { ...init, token });
      } catch (e) {
        if ((e as ApiError).status === 401) logout();
        throw e;
      }
    },
    [token, logout]
  );

  const refreshUser = useCallback(async () => {
    if (!token) return;
    const { user } = await apiFetch<{ user: AdminUser }>('/auth/me', { token });
    setUser(user);
  }, [token]);

  useEffect(() => {
    const t = typeof window !== 'undefined' ? sessionStorage.getItem(TOKEN_KEY) : null;
    if (!t) {
      setLoading(false);
      return;
    }
    apiFetch<{ user: AdminUser }>('/auth/me', { token: t })
      .then(({ user }) => {
        setToken(t);
        setUser(user);
      })
      .catch(() => sessionStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const login = (t: string, u: AdminUser) => {
    sessionStorage.setItem(TOKEN_KEY, t);
    setToken(t);
    setUser(u);
  };

  const can = (perm: string) => !!user && (user.role === 'super_admin' || user.permissions.includes(perm));

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }} role="status">Loading…</div>;
  return <AdminCtx.Provider value={{ user, token, api, can, login, logout, refreshUser }}>{children}</AdminCtx.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminCtx);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}

export const fmtDate = (s?: string | null, withTime = false) =>
  s ? new Date(s.includes('T') || s.includes('Z') ? s : s.replace(' ', 'T') + 'Z').toLocaleString('en-IN', withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }) : '—';

export function Status({ value }: { value: string }) {
  return <span className={`status status-${value}`}>{value.replace('_', ' ')}</span>;
}

export function ErrorBox({ error }: { error: string | null }) {
  if (!error) return null;
  return <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>{error}</div>;
}
