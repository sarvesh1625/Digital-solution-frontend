'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAdmin, ErrorBox } from '@/components/admin/AdminContext';
import { InteractionItem, KIND_LABELS, WorkforceTabs, fmtDay, type Interaction } from '@/components/admin/workforce/shared';

interface History { items: Interaction[]; total: number; page: number; pageSize: number; counts: Record<string, number>; authors: { id: number; name: string }[] }

const EMPTY = { q: '', kind: '', personType: '', authorId: '', from: '', to: '' };
const KINDS = ['call', 'whatsapp', 'visit', 'note', 'status_change'];

/** YYYY-MM-DD of an instant in the browser's timezone. */
const localDay = (isoStr: string) => {
  const d = new Date(isoStr);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export default function InteractionHistory() {
  const { api } = useAdmin();
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<History | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const p = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && p.set(k, v));
    p.set('page', String(page));
    const t = setTimeout(() => api<History>(`/workforce/history?${p}`).then(setData).catch((e) => setError(e.message)), filters.q ? 250 : 0);
    return () => clearTimeout(t);
  }, [api, filters, page]);

  const set = (k: keyof typeof EMPTY, v: string) => { setPage(1); setFilters((f) => ({ ...f, [k]: v })); };
  const active = Object.values(filters).some(Boolean);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const totalAll = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;
  const groups = useMemo(() => {
    const out: { day: string; items: Interaction[] }[] = [];
    for (const n of data?.items || []) {
      const day = localDay(n.createdAt);
      if (out[out.length - 1]?.day !== day) out.push({ day, items: [] });
      out[out.length - 1].items.push(n);
    }
    return out;
  }, [data]);

  return (
    <>
      <div className="admin-top">
        <div><h1 style={{ marginBottom: '0.2rem' }}>Interaction history</h1><p className="muted" style={{ margin: 0 }}>Every call, WhatsApp, visit, note and status change across all workforce leads, newest first.</p></div>
      </div>
      <WorkforceTabs />

      <div className="pipeline" role="group" aria-label="Interaction type" style={{ marginBottom: '1rem' }}>
        <button type="button" aria-pressed={!filters.kind} onClick={() => set('kind', '')}>All ({totalAll})</button>
        {KINDS.map((k) => <button key={k} type="button" aria-pressed={filters.kind === k} onClick={() => set('kind', k)}>{KIND_LABELS[k]} ({data?.counts[k] || 0})</button>)}
      </div>
      <div className="toolbar">
        <div className="field"><label htmlFor="hq">Search</label><input id="hq" type="search" placeholder="Lead name, phone or what was said" value={filters.q} onChange={(e) => set('q', e.target.value)} /></div>
        <div className="field"><label htmlFor="ht">Worker / user</label><select id="ht" value={filters.personType} onChange={(e) => set('personType', e.target.value)}><option value="">All</option><option value="worker">Workers</option><option value="user">Users</option></select></div>
        <div className="field"><label htmlFor="ha">Team member</label><select id="ha" value={filters.authorId} onChange={(e) => set('authorId', e.target.value)}><option value="">Anyone</option>{data?.authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
        <div className="field"><label htmlFor="hf">From</label><input id="hf" type="date" value={filters.from} onChange={(e) => set('from', e.target.value)} /></div>
        <div className="field"><label htmlFor="hto">To</label><input id="hto" type="date" value={filters.to} onChange={(e) => set('to', e.target.value)} /></div>
        {active && <button type="button" className="btn btn-ghost btn-sm" style={{ minHeight: 48 }} onClick={() => { setFilters(EMPTY); setPage(1); }}>Clear filters</button>}
      </div>
      <ErrorBox error={error} />
      <p className="muted" style={{ fontSize: '0.85rem' }} role="status">{data ? `${data.total} entr${data.total === 1 ? 'y' : 'ies'}${active ? ' match these filters' : ''}` : 'Loading…'}</p>

      <div className="panel">
        {data && !data.items.length && <p className="muted" style={{ margin: 0 }}>{active ? 'Nothing matches these filters.' : 'No interactions logged yet. Open a lead and use “Log interaction” after each call, WhatsApp or visit.'}</p>}
        {groups.map((g) => (
          <section key={g.day}>
            <h3 className="day-group">{fmtDay(g.day)}</h3>
            <ul className="timeline">{g.items.map((n) => <InteractionItem key={n.id} n={n} />)}</ul>
          </section>
        ))}
      </div>
      {data && pages > 1 && (
        <div className="btn-row" style={{ marginTop: '1rem', alignItems: 'center' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)} type="button">Newer</button>
          <span>Page {page} of {pages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)} type="button">Older</button>
        </div>
      )}
    </>
  );
}
