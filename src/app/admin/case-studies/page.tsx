'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAdmin, fmtDate, Status, ErrorBox } from '@/components/admin/AdminContext';

interface Row { id: number; slug: string; title: string; client: string; status: string; permission: boolean; featured: boolean; updatedAt: string }

export default function CaseStudiesAdmin() {
  const { api, can } = useAdmin();
  const [items, setItems] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api<{ items: Row[] }>('/case-studies').then((d) => setItems(d.items)).catch((e) => setError(e.message)); }, [api]);
  return (
    <>
      <div className="admin-top"><h1>Case studies</h1>{can('content:write') && <Link href="/admin/case-studies/new/" className="btn btn-primary btn-sm">New case study</Link>}</div>
      <p className="muted">Publishing requires recorded client permission. Every metric must record its source system and date range.</p>
      <ErrorBox error={error} />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Title</th><th>Status</th><th>Permission</th><th>Featured</th><th>Updated</th></tr></thead>
          <tbody>
            {items?.map((c) => (
              <tr key={c.id}>
                <td><Link href={`/admin/case-studies/${c.id}/`}><strong>{c.client || c.title}</strong></Link><div className="muted" style={{ fontSize: '0.8rem' }}>/case-studies/{c.slug}/</div></td>
                <td><Status value={c.status} /></td>
                <td>{c.permission ? 'Recorded' : <span style={{ color: 'var(--danger)' }}>Missing</span>}</td>
                <td>{c.featured ? 'Yes' : 'No'}</td>
                <td>{fmtDate(c.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
