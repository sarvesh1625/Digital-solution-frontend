'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAdmin } from '../AdminContext';

export interface WorkforceLead {
  id: number;
  reference: string;
  leadDate: string;
  name: string;
  phone: string | null;
  skills: string[];
  location: string | null;
  age: number | null;
  personType: 'worker' | 'user';
  registered: boolean;
  registeredAt: string | null;
  status: string;
  note: string | null;
  source: string | null;
  ownerId: number | null;
  ownerName?: string | null;
  nextFollowUpAt: string | null;
  nextAction: string | null;
  lastContactAt?: string | null;
  interactions?: number;
  createdAt: string;
}

/** One entry in a lead's interaction history. */
export interface Interaction { id: number; leadId: number; leadName: string; leadPhone: string | null; personType: string; kind: string; body: string; authorName: string; createdAt: string }

export const KIND_LABELS: Record<string, string> = { call: 'Call', whatsapp: 'WhatsApp', visit: 'Visit', note: 'Note', status_change: 'Update' };
export const kindLabel = (k: string) => KIND_LABELS[k] || k;

/** "2 h ago", "3 d ago" — compact relative time for last contact. */
export function timeAgo(isoStr?: string | null) {
  if (!isoStr) return '';
  const mins = Math.round((Date.now() - new Date(isoStr).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} d ago`;
}

/** Local time of day, e.g. 4:25 pm. */
export const fmtTime = (isoStr: string) => new Date(isoStr).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export function KindBadge({ kind }: { kind: string }) {
  return <span className={`kind-badge kind-${kind}`}>{kindLabel(kind)}</span>;
}

/** One history entry: kind, lead, who and when, and what happened. */
export function InteractionItem({ n, showLead = true, showDate = false }: { n: Interaction; showLead?: boolean; showDate?: boolean }) {
  return (
    <li>
      <div className="meta">
        <KindBadge kind={n.kind} />
        {showLead && <> <Link href={`/admin/workforce/${n.leadId}/`}><strong>{n.leadName}</strong></Link> <span className="muted">· {typeLabel(n.personType)}</span></>}
        <span> · {n.authorName} · {showDate ? new Date(n.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : fmtTime(n.createdAt)}</span>
      </div>
      <div style={{ whiteSpace: 'pre-wrap' }}>{n.body}</div>
    </li>
  );
}

/** Shift a YYYY-MM-DD date by whole days. */
export const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const WF_STATUSES = ['new', 'contacted', 'interested', 'registered', 'not_interested'];
export const statusLabel = (s: string) => s.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase());
export const typeLabel = (t: string) => (t === 'user' ? 'User' : 'Worker');

export interface WfMeta { skills: { name: string; count: number }[]; skillSuggestions: string[]; locations: { name: string; count: number }[] }

export function useWfMeta(reloadKey = 0) {
  const { api } = useAdmin();
  const [meta, setMeta] = useState<WfMeta>({ skills: [], skillSuggestions: [], locations: [] });
  useEffect(() => {
    api<WfMeta>('/workforce/meta').then(setMeta).catch(() => {});
  }, [api, reloadKey]);
  return meta;
}

/** Date (YYYY-MM-DD) shown as e.g. 16 Dec 2026. */
export const fmtDay = (d?: string | null) => (d ? new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const todayLocal = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const waLink = (phone?: string | null) => {
  if (!phone) return '';
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`; // assume an Indian mobile number
  return `https://wa.me/${digits}`;
};

export function WorkforceTabs() {
  const pathname = usePathname();
  const tabs = [
    { href: '/admin/workforce/', label: 'Leads board' },
    { href: '/admin/workforce/daily/', label: 'Daily' },
    { href: '/admin/workforce/history/', label: 'Interaction history' },
    { href: '/admin/workforce/analytics/', label: 'Analytics' },
  ];
  return (
    <nav className="pipeline" aria-label="Workforce sections" style={{ marginBottom: '1.25rem' }}>
      {tabs.map((t) => {
        const active = t.href === '/admin/workforce/' ? pathname === '/admin/workforce/' || pathname === '/admin/workforce' : pathname.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className="tab-link" aria-current={active ? 'page' : undefined}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function RegisteredBadge({ registered }: { registered: boolean }) {
  return <span className={`status ${registered ? 'status-won' : 'status-draft'}`}>{registered ? '✓ Registered' : 'Not registered'}</span>;
}

export function TypeBadge({ type }: { type: string }) {
  return <span className={`status ${type === 'user' ? 'status-proposal' : 'status-discovery'}`}>{typeLabel(type)}</span>;
}
