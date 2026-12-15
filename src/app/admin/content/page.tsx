'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAdmin, fmtDate, Status, ErrorBox } from '@/components/admin/AdminContext';

const TYPES = [
  { v: 'insight', l: 'Insights' },
  { v: 'page', l: 'Pages' },
  { v: 'faq', l: 'FAQs' },
  { v: 'team', l: 'Team' },
  { v: 'testimonial', l: 'Testimonials' },
];
interface Row { id: number; type: string; title: string; slug: string; status: string; updatedAt: string }

export default function ContentAdmin() {
  const { api, can } = useAdmin();
  const [type, setType] = useState('insight');
  const [items, setItems] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { setItems(null); api<{ items: Row[] }>(`/content?type=${type}`).then((d) => setItems(d.items)).catch((e) => setError(e.message)); }, [api, type]);
  return (
    <>
      <div className="admin-top"><h1>Content</h1>{can('content:write') && <Link href={`/admin/content/new/?type=${type}`} className="btn btn-primary btn-sm">New {TYPES.find((t) => t.v === type)?.l.replace(/s$/, '').toLowerCase()}</Link>}</div>
      <div className="pipeline" role="group" aria-label="Content type" style={{ marginBottom: '1rem' }}>
        {TYPES.map((t) => <button key={t.v} type="button" aria-pressed={type === t.v} onClick={() => setType(t.v)}>{t.l}</button>)}
      </div>
      {type === 'team' && <p className="muted">Team profiles appear on the About page. Use real people and roles only.</p>}
      {type === 'testimonial' && <p className="muted">Testimonials appear on the homepage only when published with recorded permission.</p>}
      <ErrorBox error={error} />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Title</th><th>Status</th><th>Updated</th></tr></thead>
          <tbody>
            {items?.map((c) => <tr key={c.id}><td><Link href={`/admin/content/${c.id}/`}><strong>{c.title}</strong></Link><div className="muted" style={{ fontSize: '0.8rem' }}>{c.slug}</div></td><td><Status value={c.status} /></td><td>{fmtDate(c.updatedAt)}</td></tr>)}
            {items && !items.length && <tr><td colSpan={3} className="muted">Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
