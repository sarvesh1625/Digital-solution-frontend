'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAdmin, fmtDate, Status, ErrorBox } from '@/components/admin/AdminContext';

interface Overview {
  leads: { total: number; last7: number; last30: number; byStatus: Record<string, number>; byService: { label: string; value: number }[]; bySource: { label: string; value: number }[]; winRate: number | null; pipelineValue: number };
  followUps: { id: number; name: string; service: string; status: string; nextFollowUpAt: string; nextAction: string | null; assignee?: string | null; overdue: boolean }[];
  recent: { id: number; name: string; service: string; status: string; leadType: string; createdAt: string }[];
  content: { caseStudies: number; insights: number; subscribers: number };
  traffic: { note: string };
}

function Bars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="muted">No data yet.</p>;
  return (
    <div className="bar-list">
      {data.slice(0, 8).map((d) => (
        <div key={d.label} className="bar-row">
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={d.label}>{d.label}</span>
          <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${(d.value / max) * 100}%`, display: 'block' }} /></span>
          <span style={{ textAlign: 'right', fontWeight: 600 }}>{d.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminOverview() {
  const { api, can, user } = useAdmin();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!can('overview:read')) return;
    api<Overview>('/overview').then(setData).catch((e) => setError(e.message));
  }, [api, can]);

  if (!can('overview:read')) return <><h1>Welcome, {user?.name}</h1><p>Use the menu to get started.</p></>;
  return (
    <>
      <div className="admin-top"><h1>Overview</h1>{can('leads:read') && <Link href="/admin/leads/" className="btn btn-primary btn-sm">Open pipeline</Link>}</div>
      <ErrorBox error={error} />
      {!data ? <p role="status">Loading…</p> : (
        <>
          <div className="kpis">
            <div className="kpi"><div className="v">{data.leads.last7}</div><div className="l">New leads, last 7 days</div></div>
            <div className="kpi"><div className="v">{data.leads.last30}</div><div className="l">New leads, last 30 days</div></div>
            <div className="kpi"><div className="v">{data.leads.byStatus.discovery + data.leads.byStatus.proposal + data.leads.byStatus.negotiation}</div><div className="l">In discovery → negotiation</div></div>
            <div className="kpi"><div className="v">{data.leads.winRate === null ? '—' : `${data.leads.winRate}%`}</div><div className="l">Win rate (won ÷ closed)</div></div>
            <div className="kpi"><div className="v">₹{data.leads.pipelineValue.toLocaleString('en-IN')}</div><div className="l">Open pipeline value</div></div>
          </div>
          <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
            <div className="panel">
              <h2>Pipeline by stage</h2>
              <Bars data={Object.entries(data.leads.byStatus).map(([label, value]) => ({ label, value }))} />
            </div>
            <div className="panel">
              <h2>Follow-up reminders (next 7 days)</h2>
              {data.followUps.length ? (
                <ul className="timeline">
                  {data.followUps.map((f) => (
                    <li key={f.id}>
                      <Link href={`/admin/leads/${f.id}/`}><strong>{f.name}</strong></Link> · {f.service}
                      <div className="meta" style={{ color: f.overdue ? 'var(--danger)' : undefined }}>{f.overdue ? 'Overdue: ' : ''}{fmtDate(f.nextFollowUpAt, true)}{f.nextAction ? ` · ${f.nextAction}` : ''}{f.assignee ? ` · ${f.assignee}` : ''}</div>
                    </li>
                  ))}
                </ul>
              ) : <p className="muted">No follow-ups due in the next 7 days.</p>}
            </div>
            <div className="panel"><h2>Leads by service</h2><Bars data={data.leads.byService} /></div>
            <div className="panel"><h2>Leads by source</h2><Bars data={data.leads.bySource} /></div>
          </div>
          <div className="grid grid-2">
            <div className="panel">
              <h2>Latest enquiries</h2>
              <table className="data"><tbody>
                {data.recent.map((r) => (
                  <tr key={r.id}><td><Link href={`/admin/leads/${r.id}/`}>{r.name}</Link><div className="muted" style={{ fontSize: '0.8rem' }}>{r.service} · {r.leadType.replace('_', ' ')}</div></td><td><Status value={r.status} /></td><td className="muted">{fmtDate(r.createdAt)}</td></tr>
                ))}
              </tbody></table>
            </div>
            <div className="panel">
              <h2>Content & audience</h2>
              <dl className="dl">
                <dt>Case studies</dt><dd>{data.content.caseStudies}</dd>
                <dt>Insights</dt><dd>{data.content.insights}</dd>
                <dt>Subscribers</dt><dd>{data.content.subscribers}</dd>
                <dt>Traffic</dt><dd className="muted">{data.traffic.note}</dd>
              </dl>
            </div>
          </div>
        </>
      )}
    </>
  );
}
