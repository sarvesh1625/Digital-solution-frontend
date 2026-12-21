'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useAdmin, ErrorBox } from '@/components/admin/AdminContext';
import { REMINDER_EVENT } from '@/components/admin/Reminders';
import { SkillChips } from '@/components/admin/SkillsInput';
import { TrendChart, type Point } from '@/components/admin/workforce/TrendChart';
import { InteractionItem, TypeBadge, WorkforceTabs, addDays, fmtDay, fmtTime, statusLabel, todayLocal, waLink, type Interaction, type WorkforceLead } from '@/components/admin/workforce/shared';

interface Daily {
  date: string;
  today: string;
  summary: { newLeads: number; workers: number; users: number; registrations: number; interactions: number; byKind: Record<string, number>; followUpsDone: number; followUpsDue: number };
  leads: WorkforceLead[];
  registrations: WorkforceLead[];
  interactions: Interaction[];
}

function DailyView() {
  const { api } = useAdmin();
  const router = useRouter();
  const params = useSearchParams();
  const day = params.get('date') || todayLocal();
  const [data, setData] = useState<Daily | null>(null);
  const [series, setSeries] = useState<Point[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setError(null);
    api<Daily>(`/workforce/daily?date=${day}`).then(setData).catch((e) => setError(e.message));
  }, [api, day, reload]);
  useEffect(() => {
    api<{ series: Point[] }>('/workforce/analytics?period=day').then((a) => setSeries(a.series)).catch(() => {});
  }, [api, reload]);
  useEffect(() => {
    const bump = () => setReload((k) => k + 1);
    window.addEventListener(REMINDER_EVENT, bump);
    return () => window.removeEventListener(REMINDER_EVENT, bump);
  }, []);

  const go = (d: string) => router.push(`/admin/workforce/daily/?date=${d}`);
  const isToday = data ? day === data.today : day === todayLocal();
  const s = data?.summary;
  const heading = isToday ? 'Today' : day === addDays(todayLocal(), -1) ? 'Yesterday' : fmtDay(day);

  return (
    <>
      <div className="admin-top">
        <div><h1 style={{ marginBottom: '0.2rem' }}>Daily leads</h1><p className="muted" style={{ margin: 0 }}>What came in, who was contacted and who registered, day by day.</p></div>
      </div>
      <WorkforceTabs />

      <div className="day-nav">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(addDays(day, -1))} aria-label="Previous day">← Previous day</button>
        <label className="sr-only" htmlFor="dday">Pick a date</label>
        <input id="dday" type="date" value={day} max={todayLocal()} onChange={(e) => e.target.value && go(e.target.value)} />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(addDays(day, 1))} disabled={isToday} aria-label="Next day">Next day →</button>
        {!isToday && <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(todayLocal())}>Today</button>}
        <h2 style={{ margin: '0 0 0 0.5rem', fontSize: '1.15rem' }}>{heading}{heading !== fmtDay(day) && <span className="muted" style={{ fontWeight: 400 }}> · {fmtDay(day)}</span>}</h2>
      </div>

      <ErrorBox error={error} />
      {!data || !s ? <p role="status">Loading…</p> : (
        <>
          <div className="kpis">
            <div className="kpi"><div className="v">{s.newLeads}</div><div className="l">New leads</div><div className="muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>{s.workers} workers · {s.users} users</div></div>
            <div className="kpi"><div className="v">{s.registrations}</div><div className="l">Registrations</div></div>
            <div className="kpi"><div className="v">{s.interactions}</div><div className="l">Interactions</div><div className="muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>{s.byKind.call || 0} calls · {s.byKind.whatsapp || 0} WhatsApp · {s.byKind.visit || 0} visits</div></div>
            <div className="kpi"><div className="v">{s.followUpsDone}</div><div className="l">Follow-ups done</div><div className="muted" style={{ fontSize: '0.78rem', marginTop: 4 }}>{s.followUpsDue} still open for this day</div></div>
          </div>

          {series.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <TrendChart data={series} title="Last 30 days — click a day to open it" onSelect={go} selectedKey={day} />
            </div>
          )}

          <div className="panel" style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2>New leads ({data.leads.length})</h2>
              {data.leads.length > 0 && <Link href={`/admin/workforce/?from=${day}&to=${day}`} style={{ fontSize: '0.85rem' }}>Open on the leads board</Link>}
            </div>
            {!data.leads.length ? <p className="muted" style={{ margin: 0 }}>No leads were added for this day.</p> : (
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Name &amp; skills</th><th>Location</th><th>Phone</th><th>Type</th><th>Status</th><th>Interactions</th><th>Owner</th></tr></thead>
                  <tbody>
                    {data.leads.map((l) => (
                      <tr key={l.id}>
                        <td><Link href={`/admin/workforce/${l.id}/`}><strong>{l.name}</strong></Link><SkillChips skills={l.skills} max={3} /></td>
                        <td>{l.location || '—'}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{l.phone ? <><a href={`tel:${l.phone}`}>{l.phone}</a><div><a href={waLink(l.phone)} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem' }}>WhatsApp</a></div></> : '—'}</td>
                        <td><TypeBadge type={l.personType} /></td>
                        <td>{l.registered ? <span className="status status-won">✓ Registered</span> : statusLabel(l.status)}</td>
                        <td>{l.interactions ? <Link href={`/admin/workforce/${l.id}/#history`}>{l.interactions}</Link> : <span className="muted">None yet</span>}</td>
                        <td>{l.ownerName || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-2">
            <div className="panel">
              <h2>Interactions &amp; updates ({data.interactions.length})</h2>
              {!data.interactions.length ? <p className="muted" style={{ margin: 0 }}>No calls, messages, visits or updates were logged on this day.</p> : (
                <ul className="timeline">{data.interactions.map((n) => <InteractionItem key={n.id} n={n} />)}</ul>
              )}
            </div>
            <div className="panel">
              <h2>Registered on this day ({data.registrations.length})</h2>
              {!data.registrations.length ? <p className="muted" style={{ margin: 0 }}>Nobody registered on this day.</p> : (
                <ul className="timeline">
                  {data.registrations.map((l) => (
                    <li key={l.id}>
                      <div className="meta">{l.registeredAt && fmtTime(l.registeredAt)} · <TypeBadge type={l.personType} /></div>
                      <Link href={`/admin/workforce/${l.id}/`}><strong>{l.name}</strong></Link>{l.location && <span className="muted"> · {l.location}</span>}
                      <SkillChips skills={l.skills} max={3} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default function DailyPage() {
  return <Suspense fallback={<p role="status">Loading…</p>}><DailyView /></Suspense>;
}
