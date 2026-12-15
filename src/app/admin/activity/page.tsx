'use client';

import { useEffect, useState } from 'react';
import { useAdmin, fmtDate, ErrorBox } from '@/components/admin/AdminContext';

interface Log { id: number; actor: string; action: string; entity: string | null; entityId: string | null; details: unknown; createdAt: string }

export default function ActivityAdmin() {
  const { api } = useAdmin();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Log[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api<{ items: Log[] }>(`/activity?page=${page}`).then((d) => setItems(d.items)).catch((e) => setError(e.message)); }, [api, page]);
  return (
    <>
      <div className="admin-top"><h1>Audit log</h1></div>
      <ErrorBox error={error} />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
          <tbody>
            {items.map((l) => (
              <tr key={l.id}><td style={{ whiteSpace: 'nowrap' }}>{fmtDate(l.createdAt, true)}</td><td>{l.actor}</td><td><code>{l.action}</code></td><td>{l.entity}{l.entityId ? ` #${l.entityId}` : ''}</td><td className="muted" style={{ fontSize: '0.8rem', maxWidth: 360, wordBreak: 'break-word' }}>{l.details ? JSON.stringify(l.details) : ''}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="btn-row" style={{ marginTop: '1rem' }}>
        <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)} type="button">Newer</button>
        <button className="btn btn-ghost btn-sm" disabled={items.length < 50} onClick={() => setPage(page + 1)} type="button">Older</button>
      </div>
    </>
  );
}
