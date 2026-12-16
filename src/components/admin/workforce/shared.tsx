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
  createdAt: string;
}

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
