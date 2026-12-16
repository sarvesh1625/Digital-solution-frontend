'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { API_URL } from '@/lib/api';
import { SERVICE_OPTIONS } from '@/lib/services';
import { useAdmin, fmtDate, Status, ErrorBox } from '@/components/admin/AdminContext';
import { Icon } from '@/components/Icon';
import { useRouter } from 'next/navigation';
import { AddLeadDrawer } from '@/components/admin/AddLeadDrawer';
import { MyRemindersPanel, REMINDER_EVENT } from '@/components/admin/Reminders';
import { SkillChips, useSkills } from '@/components/admin/SkillsInput';

const LEAD_STATUSES = ['new', 'contacted', 'discovery', 'proposal', 'negotiation', 'won', 'lost'];

interface Lead { id: number; reference: string; name: string; email: string | null; phone: string | null; company: string | null; service: string; status: string; leadType: string; qualified: boolean | null; ownerName?: string | null; skills?: string[]; utm: { source: string | null }; source: string | null; createdAt: string; nextFollowUpAt: string | null }

export default function LeadsPage() {
  const { api, token, can } = useAdmin();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState({ status: '', service: '', q: '', qualified: '', leadType: '', skill: '' });
  const { used: usedSkills } = useSkills();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: Lead[]; total: number; pageSize: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const qs = useCallback(() => {
    const p = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && p.set(k, v));
    return p;
  }, [filters]);

  useEffect(() => {
    const p = qs();
    p.set('page', String(page));
    api<{ items: Lead[]; total: number; pageSize: number }>(`/leads?${p}`).then(setData).catch((e) => setError(e.message));
  }, [api, qs, page, reloadKey]);

  useEffect(() => {
    const bump = () => setReloadKey((k) => k + 1);
    window.addEventListener(REMINDER_EVENT, bump);
    return () => window.removeEventListener(REMINDER_EVENT, bump);
  }, []);

  async function exportCsv() {
    const res = await fetch(`${API_URL}/admin/leads/export.csv?${qs()}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return setError('Export failed');
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const set = (k: keyof typeof filters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setPage(1); setFilters((f) => ({ ...f, [k]: e.target.value })); };
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <div className="admin-top">
        <h1>Leads & CRM</h1>
        <div className="btn-row">
          {can('leads:write') && <button className="btn btn-primary btn-sm" onClick={() => setAdding(true)} type="button">+ Add lead</button>}
          {can('leads:export') && <button className="btn btn-ghost btn-sm" onClick={exportCsv} type="button"><Icon name="download" size={16} /> Export CSV</button>}
        </div>
      </div>
      {adding && <AddLeadDrawer onClose={() => setAdding(false)} onCreated={(id) => { setAdding(false); router.push(`/admin/leads/${id}/`); }} />}
      <MyRemindersPanel />
      <div className="pipeline" role="group" aria-label="Filter by stage" style={{ marginBottom: '1rem' }}>
        <button type="button" aria-pressed={!filters.status} onClick={() => { setPage(1); setFilters((f) => ({ ...f, status: '' })); }}>All</button>
        {LEAD_STATUSES.map((s) => <button key={s} type="button" aria-pressed={filters.status === s} onClick={() => { setPage(1); setFilters((f) => ({ ...f, status: s })); }}>{s}</button>)}
      </div>
      <div className="toolbar">
        <div className="field"><label htmlFor="q">Search</label><input id="q" type="search" placeholder="Name, email, company, phone" value={filters.q} onChange={set('q')} /></div>
        <div className="field"><label htmlFor="svc">Service</label><select id="svc" value={filters.service} onChange={set('service')}><option value="">All</option>{SERVICE_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="type">Type</label><select id="type" value={filters.leadType} onChange={set('leadType')}><option value="">All</option>{['enquiry', 'manual', 'call_request', 'proposal_request', 'similar_project', 'checklist_download'].map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}</select></div>
        <div className="field"><label htmlFor="skill">Skill</label><select id="skill" value={filters.skill} onChange={set('skill')}><option value="">All skills</option>{usedSkills.map((sk) => <option key={sk.name} value={sk.name}>{sk.name} ({sk.count})</option>)}</select></div>
        <div className="field"><label htmlFor="qual">Qualified</label><select id="qual" value={filters.qualified} onChange={set('qualified')}><option value="">Any</option><option value="true">Qualified</option><option value="false">Unqualified</option><option value="unknown">Not assessed</option></select></div>
      </div>
      <ErrorBox error={error} />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Lead</th><th>Service</th><th>Stage</th><th>Source</th><th>Owner</th><th>Follow-up</th><th>Received</th></tr></thead>
          <tbody>
            {data?.items.map((l) => (
              <tr key={l.id}>
                <td><Link href={`/admin/leads/${l.id}/`}><strong>{l.name}</strong></Link><div className="muted" style={{ fontSize: '0.8rem' }}>{l.reference} · {l.company || l.email || l.phone}</div><SkillChips skills={l.skills} /></td>
                <td>{l.service}<div className="muted" style={{ fontSize: '0.8rem' }}>{l.leadType.replace('_', ' ')}</div></td>
                <td><Status value={l.status} />{l.qualified === true && <div style={{ fontSize: '0.75rem', color: 'var(--accent-ink)' }}>qualified</div>}{l.qualified === false && <div className="muted" style={{ fontSize: '0.75rem' }}>unqualified</div>}</td>
                <td>{l.utm.source || l.source || 'direct'}</td>
                <td>{l.ownerName || <span className="muted">Unassigned</span>}</td>
                <td className={l.nextFollowUpAt && new Date(l.nextFollowUpAt) < new Date() ? 'overdue-text' : undefined}>{l.nextFollowUpAt ? <>{fmtDate(l.nextFollowUpAt, true)}{new Date(l.nextFollowUpAt) < new Date() && <div style={{ fontSize: '0.75rem' }}>Overdue</div>}</> : '—'}</td>
                <td>{fmtDate(l.createdAt, true)}</td>
              </tr>
            ))}
            {data && !data.items.length && <tr><td colSpan={7} className="muted">No leads match these filters.{can('leads:write') && <> <button type="button" className="text-link" style={{ background: 'none', border: 0, cursor: 'pointer', font: 'inherit' }} onClick={() => setAdding(true)}>Add one manually</button></>}</td></tr>}
          </tbody>
        </table>
      </div>
      {data && pages > 1 && (
        <div className="btn-row" style={{ marginTop: '1rem', alignItems: 'center' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)} type="button">Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)} type="button">Next</button>
        </div>
      )}
    </>
  );
}
