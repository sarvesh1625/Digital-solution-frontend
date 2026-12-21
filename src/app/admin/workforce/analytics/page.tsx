'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAdmin, ErrorBox } from '@/components/admin/AdminContext';
import { WorkforceTabs } from '@/components/admin/workforce/shared';
import { BreakdownBars, TrendChart, type Point } from '@/components/admin/workforce/TrendChart';

interface Analytics {
  period: 'day' | 'week' | 'month' | 'year';
  totals: { leads: number; registered: number; notRegistered: number; conversionRate: number; workers: number; users: number; registeredWorkers: number; registeredUsers: number; overdueFollowUps: number; upcomingFollowUps: number };
  current: { label: string; leads: number; registrations: number; prevLabel?: string; prevLeads: number; prevRegistrations: number };
  series: Point[];
  bySkill: { label: string; leads: number; registered: number }[];
  byLocation: { label: string; leads: number; registered: number }[];
  byAge: { label: string; leads: number; registered: number }[];
  byStatus: { label: string; leads: number }[];
}

const PERIODS = [
  { v: 'day', l: 'Daily', current: 'Today', prev: 'yesterday' },
  { v: 'week', l: 'Weekly', current: 'This week', prev: 'last week' },
  { v: 'month', l: 'Monthly', current: 'This month', prev: 'last month' },
  { v: 'year', l: 'Yearly', current: 'This year', prev: 'last year' },
] as const;

function Delta({ now, before, label }: { now: number; before: number; label: string }) {
  const diff = now - before;
  if (diff === 0) return <span className="muted">Same as {label}</span>;
  return <span className={diff > 0 ? 'delta-up' : 'delta-down'}>{diff > 0 ? '▲' : '▼'} {Math.abs(diff)} vs {label} ({before})</span>;
}

export default function WorkforceAnalytics() {
  const { api } = useAdmin();
  const router = useRouter();
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [type, setType] = useState('');
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Analytics>(`/workforce/analytics?period=${period}${type ? `&personType=${type}` : ''}`).then(setData).catch((e) => setError(e.message));
  }, [api, period, type]);

  const p = PERIODS.find((x) => x.v === period)!;
  return (
    <>
      <div className="admin-top"><div><h1 style={{ marginBottom: '0.2rem' }}>Workforce analytics</h1><p className="muted" style={{ margin: 0 }}>Leads by the date they came in; registrations by the date they registered.</p></div></div>
      <WorkforceTabs />
      <div className="toolbar" style={{ alignItems: 'center' }}>
        <div className="pipeline" role="group" aria-label="Period">
          {PERIODS.map((x) => <button key={x.v} type="button" aria-pressed={period === x.v} onClick={() => setPeriod(x.v)}>{x.l}</button>)}
        </div>
        <div className="pipeline" role="group" aria-label="Worker or user">
          {[['', 'Everyone'], ['worker', 'Workers'], ['user', 'Users']].map(([v, l]) => <button key={v} type="button" aria-pressed={type === v} onClick={() => setType(v)}>{l}</button>)}
        </div>
      </div>
      <ErrorBox error={error} />
      {!data ? <p role="status">Loading…</p> : (
        <>
          <div className="kpis">
            <div className="kpi"><div className="v">{data.totals.registered}</div><div className="l">Registrations as of now</div><div style={{ fontSize: '0.78rem', marginTop: 4 }} className="muted">{data.totals.registeredWorkers} workers · {data.totals.registeredUsers} users</div></div>
            <div className="kpi"><div className="v">{data.totals.leads}</div><div className="l">Total leads</div><div style={{ fontSize: '0.78rem', marginTop: 4 }} className="muted">{data.totals.workers} workers · {data.totals.users} users</div></div>
            <div className="kpi"><div className="v">{data.totals.conversionRate}%</div><div className="l">Registration rate</div><div style={{ fontSize: '0.78rem', marginTop: 4 }} className="muted">{data.totals.notRegistered} not registered yet</div></div>
            <div className="kpi"><div className="v">{data.current.leads}</div><div className="l">New leads · {p.current.toLowerCase()}</div><div style={{ fontSize: '0.78rem', marginTop: 4 }}><Delta now={data.current.leads} before={data.current.prevLeads} label={p.prev} /></div></div>
            <div className="kpi"><div className="v">{data.current.registrations}</div><div className="l">Registrations · {p.current.toLowerCase()}</div><div style={{ fontSize: '0.78rem', marginTop: 4 }}><Delta now={data.current.registrations} before={data.current.prevRegistrations} label={p.prev} /></div></div>
            <div className="kpi"><div className="v" style={{ color: data.totals.overdueFollowUps ? 'var(--danger)' : undefined }}>{data.totals.overdueFollowUps}</div><div className="l">Overdue follow-ups</div><div style={{ fontSize: '0.78rem', marginTop: 4 }} className="muted">{data.totals.upcomingFollowUps} upcoming</div></div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <TrendChart
              data={data.series}
              title={`${p.l} new leads and registrations (${period === 'year' ? 'last 5 years' : period === 'month' ? 'last 12 months' : period === 'week' ? 'last 12 weeks' : 'last 30 days'})`}
              onSelect={period === 'day' ? (key) => router.push(`/admin/workforce/daily/?date=${key}`) : undefined}
            />
          </div>
          <div className="grid grid-2">
            <BreakdownBars title="By skill" rows={data.bySkill} />
            <BreakdownBars title="By location" rows={data.byLocation} />
            <BreakdownBars title="By age group" rows={data.byAge} />
            <BreakdownBars title="By status" rows={data.byStatus} />
          </div>
        </>
      )}
    </>
  );
}
