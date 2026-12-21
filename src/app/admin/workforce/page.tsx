'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { API_URL } from '@/lib/api';
import { Icon } from '@/components/Icon';
import { useAdmin, fmtDate, ErrorBox } from '@/components/admin/AdminContext';
import { MyRemindersPanel, REMINDER_EVENT, announceReminderChange } from '@/components/admin/Reminders';
import { SkillChips } from '@/components/admin/SkillsInput';
import { AddWorkforceDrawer } from '@/components/admin/workforce/AddWorkforceDrawer';
import { WF_STATUSES, WorkforceTabs, TypeBadge, fmtDay, statusLabel, timeAgo, useWfMeta, waLink, type WorkforceLead } from '@/components/admin/workforce/shared';

interface Totals { leads: number; registered: number; notRegistered: number; conversionRate: number; workers: number; users: number; overdueFollowUps: number }

const EMPTY = { q: '', personType: '', registered: '', status: '', skill: '', location: '', from: '', to: '', followUp: '' };

export default function WorkforceBoard() {
  const { api, token, can } = useAdmin();
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: WorkforceLead[]; total: number; pageSize: number } | null>(null);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [reload, setReload] = useState(0);
  const [flash, setFlash] = useState('');
  const meta = useWfMeta(reload);

  // Allow links such as ?from=2026-12-21&to=2026-12-21 (used by the Daily view).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const init = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, p.get(k) || ''])) as typeof EMPTY;
    if (Object.values(init).some(Boolean)) setFilters(init);
  }, []);

  const qs = useCallback(() => {
    const p = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && p.set(k, v));
    return p;
  }, [filters]);

  useEffect(() => {
    const p = qs();
    p.set('page', String(page));
    api<{ items: WorkforceLead[]; total: number; pageSize: number }>(`/workforce?${p}`).then(setData).catch((e) => setError(e.message));
    api<{ totals: Totals }>('/workforce/analytics?period=month').then((a) => setTotals(a.totals)).catch(() => {});
  }, [api, qs, page, reload]);

  useEffect(() => {
    const bump = () => setReload((k) => k + 1);
    window.addEventListener(REMINDER_EVENT, bump);
    return () => window.removeEventListener(REMINDER_EVENT, bump);
  }, []);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setPage(1); setFilters((f) => ({ ...f, [k]: e.target.value })); };
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const active = Object.values(filters).some(Boolean);

  async function toggleRegistered(l: WorkforceLead) {
    try {
      await api(`/workforce/${l.id}`, { method: 'PATCH', body: JSON.stringify({ registered: !l.registered }) });
      setReload((k) => k + 1);
    } catch (e) { setError((e as Error).message); }
  }

  async function exportCsv() {
    const res = await fetch(`${API_URL}/admin/workforce/export.csv?${qs()}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return setError('Export failed');
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href = url;
    a.download = `workforce-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="admin-top">
        <div><h1 style={{ marginBottom: '0.2rem' }}>Workforce leads</h1><p className="muted" style={{ margin: 0 }}>Workers and labour, and the users who hire them.</p></div>
        <div className="btn-row">
          {can('leads:write') && <button className="btn btn-primary btn-sm" type="button" onClick={() => setAdding(true)}>+ Add lead</button>}
          {can('leads:export') && <button className="btn btn-ghost btn-sm" type="button" onClick={exportCsv}><Icon name="download" size={16} /> Export CSV</button>}
        </div>
      </div>
      <WorkforceTabs />
      {adding && (
        <AddWorkforceDrawer
          meta={meta}
          onClose={() => setAdding(false)}
          onCreated={(_id, another) => {
            setReload((k) => k + 1);
            announceReminderChange();
            setFlash('Lead saved.');
            setTimeout(() => setFlash(''), 2500);
            if (!another) setAdding(false);
          }}
        />
      )}
      {flash && <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>{flash}</div>}

      {totals && (
        <div className="kpis">
          <div className="kpi"><div className="v">{totals.leads}</div><div className="l">Total leads</div></div>
          <div className="kpi"><div className="v">{totals.registered}</div><div className="l">Registered so far</div></div>
          <div className="kpi"><div className="v">{totals.notRegistered}</div><div className="l">Not registered yet</div></div>
          <div className="kpi"><div className="v">{totals.conversionRate}%</div><div className="l">Registration rate</div></div>
          <div className="kpi"><div className="v">{totals.workers} / {totals.users}</div><div className="l">Workers / users</div></div>
          <div className="kpi"><div className="v" style={{ color: totals.overdueFollowUps ? 'var(--danger)' : undefined }}>{totals.overdueFollowUps}</div><div className="l">Overdue follow-ups</div></div>
        </div>
      )}

      <MyRemindersPanel listPath="/workforce/reminders" basePath="/workforce/reminders" title="Workforce follow-ups" />

      <div className="toolbar">
        <div className="field"><label htmlFor="wq">Search</label><input id="wq" type="search" placeholder="Name, phone, location, note" value={filters.q} onChange={set('q')} /></div>
        <div className="field"><label htmlFor="wt">Worker / user</label><select id="wt" value={filters.personType} onChange={set('personType')}><option value="">All</option><option value="worker">Workers</option><option value="user">Users</option></select></div>
        <div className="field"><label htmlFor="wr">Registered</label><select id="wr" value={filters.registered} onChange={set('registered')}><option value="">All</option><option value="true">Registered</option><option value="false">Not registered</option></select></div>
        <div className="field"><label htmlFor="wsk">Skill</label><select id="wsk" value={filters.skill} onChange={set('skill')}><option value="">All skills</option>{meta.skills.map((s) => <option key={s.name} value={s.name}>{s.name} ({s.count})</option>)}</select></div>
        <div className="field"><label htmlFor="wl">Location</label><select id="wl" value={filters.location} onChange={set('location')}><option value="">All locations</option>{meta.locations.map((s) => <option key={s.name} value={s.name}>{s.name} ({s.count})</option>)}</select></div>
        <div className="field"><label htmlFor="ws">Status</label><select id="ws" value={filters.status} onChange={set('status')}><option value="">All</option>{WF_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></div>
        <div className="field"><label htmlFor="wfu">Follow-up</label><select id="wfu" value={filters.followUp} onChange={set('followUp')}><option value="">Any</option><option value="overdue">Overdue</option><option value="upcoming">Upcoming</option><option value="none">None set</option></select></div>
        <div className="field"><label htmlFor="wfrom">From</label><input id="wfrom" type="date" value={filters.from} onChange={set('from')} /></div>
        <div className="field"><label htmlFor="wto">To</label><input id="wto" type="date" value={filters.to} onChange={set('to')} /></div>
        {active && <button type="button" className="btn btn-ghost btn-sm" style={{ minHeight: 48 }} onClick={() => { setFilters(EMPTY); setPage(1); }}>Clear filters</button>}
      </div>
      <ErrorBox error={error} />
      <p className="muted" style={{ fontSize: '0.85rem' }} role="status">{data ? `${data.total} lead${data.total === 1 ? '' : 's'}${active ? ' match these filters' : ''}` : 'Loading…'}</p>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Date</th><th>Name &amp; skills</th><th>Location</th><th>Phone</th><th>Age</th><th>Type</th><th>Registered</th><th>Status</th><th>Last contact</th><th>Follow-up</th><th>Note</th></tr></thead>
          <tbody>
            {data?.items.map((l) => {
              const overdue = l.nextFollowUpAt && new Date(l.nextFollowUpAt) < new Date();
              return (
                <tr key={l.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmtDay(l.leadDate)}</td>
                  <td><Link href={`/admin/workforce/${l.id}/`}><strong>{l.name}</strong></Link><div className="muted" style={{ fontSize: '0.75rem' }}>{l.reference}</div><SkillChips skills={l.skills} max={3} /></td>
                  <td>{l.location || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{l.phone ? <><a href={`tel:${l.phone}`}>{l.phone}</a><div><a href={waLink(l.phone)} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem' }}>WhatsApp</a></div></> : '—'}</td>
                  <td>{l.age ?? '—'}</td>
                  <td><TypeBadge type={l.personType} /></td>
                  <td>
                    {can('leads:write') ? (
                      <button type="button" className={`toggle-reg${l.registered ? ' on' : ''}`} onClick={() => toggleRegistered(l)} aria-pressed={l.registered} aria-label={`${l.name}: ${l.registered ? 'registered. Click to mark not registered' : 'not registered. Click to mark registered'}`}>
                        {l.registered ? '✓ Yes' : 'No'}
                      </button>
                    ) : l.registered ? 'Yes' : 'No'}
                    {l.registeredAt && <div className="muted" style={{ fontSize: '0.72rem' }}>{fmtDate(l.registeredAt)}</div>}
                  </td>
                  <td><span className={`status status-${l.status === 'registered' ? 'won' : l.status === 'not_interested' ? 'lost' : l.status === 'interested' ? 'proposal' : l.status}`}>{statusLabel(l.status)}</span></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{l.lastContactAt ? <Link href={`/admin/workforce/${l.id}/#history`} title={fmtDate(l.lastContactAt, true)}>{timeAgo(l.lastContactAt)}<div className="muted" style={{ fontSize: '0.72rem' }}>{l.interactions} interaction{l.interactions === 1 ? '' : 's'}</div></Link> : <span className="muted">Never</span>}</td>
                  <td className={overdue ? 'overdue-text' : undefined} style={{ whiteSpace: 'nowrap' }}>{l.nextFollowUpAt ? <>{fmtDate(l.nextFollowUpAt, true)}{overdue && <div style={{ fontSize: '0.72rem' }}>Overdue</div>}</> : '—'}</td>
                  <td className="note-cell" title={l.note || ''}>{l.note || <span className="muted">—</span>}</td>
                </tr>
              );
            })}
            {data && !data.items.length && <tr><td colSpan={11} className="muted">{active ? 'No leads match these filters.' : 'No workforce leads yet. Click “+ Add lead” to add the first one.'}</td></tr>}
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
