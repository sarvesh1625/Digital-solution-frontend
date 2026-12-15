'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/lib/api';
import { useAdmin, fmtDate, Status, ErrorBox } from '@/components/admin/AdminContext';

interface Project { id?: number; title: string; client: string | null; category: string | null; scope: string | null; status: string; startDate: string | null; endDate: string | null; updatedAt?: string }
const blank: Project = { title: '', client: '', category: '', scope: '', status: 'planned', startDate: '', endDate: '' };

export default function ProjectsAdmin() {
  const { api, can } = useAdmin();
  const [items, setItems] = useState<Project[]>([]);
  const [edit, setEdit] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => api<{ items: Project[] }>('/projects').then((d) => setItems(d.items)).catch((e) => setError(e.message)), [api]);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const { id, updatedAt: _u, ...body } = edit;
    try {
      await api(id ? `/projects/${id}` : '/projects', { method: id ? 'PUT' : 'POST', body: JSON.stringify({ ...body, startDate: body.startDate || null, endDate: body.endDate || null }) });
      setEdit(null); load();
    } catch (err) { setError((err as ApiError).message); }
  }
  const set = (k: keyof Project) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setEdit({ ...(edit as Project), [k]: e.target.value });

  return (
    <>
      <div className="admin-top"><h1>Projects</h1>{can('projects:write') && <button className="btn btn-primary btn-sm" type="button" onClick={() => setEdit({ ...blank })}>New project</button>}</div>
      <ErrorBox error={error} />
      {edit && (
        <form className="panel form" onSubmit={save} style={{ marginBottom: '1rem' }}>
          <h2>{edit.id ? 'Edit project' : 'New project'}</h2>
          <div className="form-row">
            <div className="field"><label htmlFor="pt">Title</label><input id="pt" type="text" required value={edit.title} onChange={set('title')} /></div>
            <div className="field"><label htmlFor="pc">Client</label><input id="pc" type="text" value={edit.client || ''} onChange={set('client')} /></div>
            <div className="field"><label htmlFor="pcat">Category</label><input id="pcat" type="text" value={edit.category || ''} onChange={set('category')} /></div>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="ps">Status</label><select id="ps" value={edit.status} onChange={set('status')}>{['planned', 'active', 'on_hold', 'completed'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select></div>
            <div className="field"><label htmlFor="psd">Start</label><input id="psd" type="date" value={edit.startDate || ''} onChange={set('startDate')} /></div>
            <div className="field"><label htmlFor="ped">End</label><input id="ped" type="date" value={edit.endDate || ''} onChange={set('endDate')} /></div>
          </div>
          <div className="field"><label htmlFor="pscope">Scope</label><textarea id="pscope" value={edit.scope || ''} onChange={set('scope')} /></div>
          <div className="btn-row"><button className="btn btn-primary btn-sm" type="submit">Save</button><button className="btn btn-ghost btn-sm" type="button" onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      )}
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Project</th><th>Category</th><th>Status</th><th>Dates</th><th /></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}><td><strong>{p.title}</strong><div className="muted" style={{ fontSize: '0.8rem' }}>{p.client}</div></td><td>{p.category}</td><td><Status value={p.status} /></td><td>{fmtDate(p.startDate)} → {fmtDate(p.endDate)}</td>
                <td>{can('projects:write') && <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEdit({ ...p })}>Edit</button>}</td></tr>
            ))}
            {!items.length && <tr><td colSpan={5} className="muted">No projects yet. Won leads can be turned into projects here.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
