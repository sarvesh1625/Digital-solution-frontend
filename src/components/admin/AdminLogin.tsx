'use client';

import { useState } from 'react';
import { apiFetch, type ApiError } from '@/lib/api';
import { useAdmin, type AdminUser } from './AdminContext';

export function AdminLogin() {
  const { login } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [needsMfa, setNeedsMfa] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch<{ token: string; user: AdminUser }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, mfaCode: needsMfa ? mfaCode : undefined }) });
      login(res.token, res.user);
    } catch (err) {
      const e2 = err as ApiError;
      if ((e2.data as { mfaRequired?: boolean })?.mfaRequired) setNeedsMfa(true);
      setError(e2.status ? e2.message : 'Cannot reach the API. Is the backend running?');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '1.5rem', background: 'var(--paper-2)' }}>
      <form onSubmit={submit} className="form-card form" style={{ width: 'min(100%, 420px)' }} noValidate>
        <div className="logo" style={{ marginBottom: '0.5rem' }}><span className="logo-mark" aria-hidden="true">G</span><span>Admin</span></div>
        <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.5rem', fontWeight: 700 }}>Sign in</h1>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {!needsMfa ? (
          <>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </>
        ) : (
          <div className="field">
            <label htmlFor="mfa">Authentication code</label>
            <input id="mfa" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} value={mfaCode} onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))} autoFocus />
            <span className="hint">Enter the 6-digit code from your authenticator app.</span>
          </div>
        )}
        <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Signing in…' : needsMfa ? 'Verify' : 'Sign in'}</button>
      </form>
    </main>
  );
}
