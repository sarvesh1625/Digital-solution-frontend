'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/lib/api';
import { useAdmin, fmtDate, Status, ErrorBox } from '@/components/admin/AdminContext';

interface U { id: number; name: string; email: string; role: string; status: string; mfaEnabled: boolean; lastLoginAt: string | null }
const ROLE_HELP: Record<string, string> = {
  super_admin: 'Everything, including users, settings and audit log',
  editor: 'Pages, insights, case studies and SEO metadata',
  sales: 'Leads, pipeline, notes, projects and exports',
  marketing_manager: 'Content plus read-only leads and reporting',
  client: 'Reserved for the phase 2 client portal',
};

export default function UsersAdmin() {
  const { api, user: me } = useAdmin();
  const [items, setItems] = useState<U[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [form, setForm] = useState({ name: '', email: '', role: 'editor', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const load = useCallback(() => api<{ items: U[]; roles: string[] }>('/users').then((d) => { setItems(d.items); setRoles(d.roles); }).catch((e) => setError(e.message)), [api]);
  useEffect(() => { load(); }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault(); setError(null); setFields({});
    try { await api('/users', { method: 'POST', body: JSON.stringify(form) }); setForm({ name: '', email: '', role: 'editor', password: '' }); load(); }
    catch (err) { setError((err as ApiError).message); setFields((err as ApiError).fields || {}); }
  }
  async function update(id: number, body: Record<string, string>) {
    try { await api(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }); load(); } catch (err) { setError((err as ApiError).message); }
  }

  return (
    <>
      <div className="admin-top"><h1>Users & roles</h1></div>
      <ErrorBox error={error} />
      <div className="table-wrap" style={{ marginBottom: '1.5rem' }}>
        <table className="data">
          <thead><tr><th>User</th><th>Role</th><th>Status</th><th>MFA</th><th>Last sign-in</th></tr></thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.name}</strong><div className="muted" style={{ fontSize: '0.8rem' }}>{u.email}</div></td>
                <td><select aria-label={`Role for ${u.name}`} value={u.role} disabled={u.id === me?.id} onChange={(e) => update(u.id, { role: e.target.value })}>{roles.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}</select></td>
                <td><Status value={u.status} />{u.id !== me?.id && <button className="btn btn-ghost btn-sm" style={{ marginLeft: 8, minHeight: 32 }} type="button" onClick={() => update(u.id, { status: u.status === 'active' ? 'disabled' : 'active' })}>{u.status === 'active' ? 'Disable' : 'Enable'}</button>}</td>
                <td>{u.mfaEnabled ? 'On' : <span style={{ color: 'var(--warn)' }}>Off</span>}</td>
                <td>{fmtDate(u.lastLoginAt, true)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="panel form" onSubmit={create} noValidate>
        <h2>Invite a team member</h2>
        <div className="form-row">
          <div className="field"><label htmlFor="un">Name</label><input id="un" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />{fields.name && <span className="error-text">{fields.name}</span>}</div>
          <div className="field"><label htmlFor="ue">Email</label><input id="ue" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />{fields.email && <span className="error-text">{fields.email}</span>}</div>
        </div>
        <div className="form-row">
          <div className="field"><label htmlFor="ur">Role</label><select id="ur" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{roles.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}</select><span className="hint">{ROLE_HELP[form.role]}</span></div>
          <div className="field"><label htmlFor="up">Temporary password</label><input id="up" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><span className="hint">10+ characters with letters and numbers. Ask them to change it and enable MFA.</span>{fields.password && <span className="error-text">{fields.password}</span>}</div>
        </div>
        <div><button className="btn btn-primary btn-sm" type="submit">Create user</button></div>
      </form>
    </>
  );
}
