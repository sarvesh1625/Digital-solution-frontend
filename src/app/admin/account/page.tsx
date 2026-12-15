'use client';

import { useState } from 'react';
import { apiFetch, type ApiError } from '@/lib/api';
import { useAdmin, ErrorBox } from '@/components/admin/AdminContext';

export default function AccountPage() {
  const { user, token, refreshUser } = useAdmin();
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [code, setCode] = useState('');
  const [disable, setDisable] = useState({ password: '', code: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState<string | null>(null);

  const call = async (path: string, body?: unknown) => apiFetch(path, { method: 'POST', token, body: body ? JSON.stringify(body) : undefined });
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setError(null); setMsg('');
    try { await fn(); setMsg(ok); } catch (e) { const er = e as ApiError; setError(er.fields ? Object.values(er.fields).join(' ') : er.message); }
  };

  return (
    <>
      <div className="admin-top"><h1>My account</h1></div>
      <ErrorBox error={error} />
      {msg && <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>{msg}</div>}
      <div className="grid grid-2">
        <div className="panel form">
          <h2>Multi-factor authentication</h2>
          {user?.mfaEnabled ? (
            <>
              <p>MFA is <strong>on</strong>. You&apos;ll be asked for a 6-digit code at each sign-in.</p>
              <form className="form" onSubmit={(e) => { e.preventDefault(); run(async () => { await call('/auth/mfa/disable', disable); await refreshUser(); }, 'MFA turned off'); }}>
                <div className="form-row">
                  <div className="field"><label htmlFor="dp">Password</label><input id="dp" type="password" value={disable.password} onChange={(e) => setDisable({ ...disable, password: e.target.value })} /></div>
                  <div className="field"><label htmlFor="dc">Current code</label><input id="dc" inputMode="numeric" maxLength={6} value={disable.code} onChange={(e) => setDisable({ ...disable, code: e.target.value })} /></div>
                </div>
                <div><button className="btn btn-ghost btn-sm" type="submit">Turn off MFA</button></div>
              </form>
            </>
          ) : !setup ? (
            <>
              <p>Protect your admin account with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password and others).</p>
              <div><button className="btn btn-primary btn-sm" type="button" onClick={() => run(async () => setSetup((await call('/auth/mfa/setup')) as { secret: string; otpauthUrl: string }), '')}>Set up MFA</button></div>
            </>
          ) : (
            <form className="form" onSubmit={(e) => { e.preventDefault(); run(async () => { await call('/auth/mfa/enable', { code }); setSetup(null); await refreshUser(); }, 'MFA is now on'); }}>
              <p>1. In your authenticator app, add an account using this setup key:</p>
              <code style={{ display: 'block', padding: '0.75rem', background: 'var(--paper-2)', borderRadius: 8, wordBreak: 'break-all', fontSize: '1rem', letterSpacing: '0.08em' }}>{setup.secret}</code>
              <p className="muted" style={{ fontSize: '0.85rem' }}>Or open this link on your phone: <a href={setup.otpauthUrl}>otpauth link</a></p>
              <div className="field"><label htmlFor="code">2. Enter the 6-digit code it shows</label><input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></div>
              <div><button className="btn btn-primary btn-sm" type="submit">Turn on MFA</button></div>
            </form>
          )}
        </div>
        <form className="panel form" onSubmit={(e) => { e.preventDefault(); run(async () => { await call('/auth/change-password', pw); setPw({ currentPassword: '', newPassword: '' }); }, 'Password changed'); }}>
          <h2>Change password</h2>
          <div className="field"><label htmlFor="cp">Current password</label><input id="cp" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
          <div className="field"><label htmlFor="np">New password</label><input id="np" type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /><span className="hint">At least 10 characters, with letters and numbers.</span></div>
          <div><button className="btn btn-primary btn-sm" type="submit">Update password</button></div>
        </form>
      </div>
    </>
  );
}
