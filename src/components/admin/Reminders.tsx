'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAdmin, fmtDate } from './AdminContext';

export interface Reminder {
  id: number;
  kind?: 'lead' | 'workforce';
  link?: string;
  leadId: number;
  leadName?: string;
  leadService?: string;
  assignedTo: number | null;
  assigneeName?: string | null;
  dueAt: string;
  note: string | null;
  status: 'open' | 'done' | 'dismissed';
  overdue: boolean;
  completedAt: string | null;
}

export const REMINDER_EVENT = 'agency-reminders-changed';
export const announceReminderChange = () => window.dispatchEvent(new Event(REMINDER_EVENT));

/** Converts a value from <input type="datetime-local"> (local time) to ISO. */
export const localToIso = (v: string) => new Date(v).toISOString();
/** Default value for a datetime-local input: tomorrow 10:00 local time. */
export function defaultDueLocal() {
  const d = new Date(Date.now() + 86_400_000);
  d.setHours(10, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function relative(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 60000);
  const text = mins < 60 ? `${mins} min` : mins < 1440 ? `${Math.round(mins / 60)} h` : `${Math.round(mins / 1440)} d`;
  return diff < 0 ? `${text} overdue` : `in ${text}`;
}

/** List of reminders with Done / Snooze / Delete actions. */
export function ReminderList({ items, showLead = true, onChange, canWrite, basePath = '/reminders' }: { items: Reminder[]; showLead?: boolean; onChange: () => void; canWrite: boolean; basePath?: string }) {
  const { api } = useAdmin();
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function act(r: Reminder, body: Record<string, unknown> | null) {
    setBusy(r.id);
    setError('');
    try {
      if (body) await api(`${basePath}/${r.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      else await api(`${basePath}/${r.id}`, { method: 'DELETE' });
      onChange();
      announceReminderChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }
  const snooze = (ms: number) => new Date(Date.now() + ms).toISOString();
  const tomorrow10 = () => localToIso(defaultDueLocal());

  if (!items.length) return <p className="muted" style={{ margin: 0 }}>No reminders here.</p>;
  return (
    <>
      {error && <div className="alert alert-error" role="alert" style={{ marginBottom: '0.75rem' }}>{error}</div>}
      <ul className="reminder-list">
        {items.map((r) => (
          <li key={`${r.kind || 'lead'}-${r.id}`} className={`reminder ${r.status !== 'open' ? 'is-closed' : r.overdue ? 'is-overdue' : ''}`}>
            <div style={{ minWidth: 0 }}>
              <div className="reminder-when">
                {r.status === 'open' ? (
                  <><strong style={{ color: r.overdue ? 'var(--danger)' : undefined }}>{relative(r.dueAt)}</strong> · {fmtDate(r.dueAt, true)}</>
                ) : (
                  <span className="muted">{r.status === 'done' ? 'Done' : 'Dismissed'} {fmtDate(r.completedAt, true)}</span>
                )}
              </div>
              <div>
                {showLead && <><Link href={r.link || `/admin/leads/${r.leadId}/`}><strong>{r.leadName}</strong></Link>{r.leadService ? <span className="muted"> · {r.leadService}</span> : null}{r.note ? ' — ' : ''}</>}
                {r.note || (!showLead ? <span className="muted">Follow up</span> : null)}
              </div>
              {r.assigneeName && <div className="muted" style={{ fontSize: '0.8rem' }}>Assigned to {r.assigneeName}</div>}
            </div>
            {canWrite && (
              <div className="reminder-actions">
                {r.status === 'open' ? (
                  <>
                    <button type="button" className="btn btn-primary btn-sm" disabled={busy === r.id} onClick={() => act(r, { status: 'done' })}>Done</button>
                    <button type="button" className="btn btn-ghost btn-sm" disabled={busy === r.id} onClick={() => act(r, { dueAt: snooze(3600_000) })} title="Snooze 1 hour">+1h</button>
                    <button type="button" className="btn btn-ghost btn-sm" disabled={busy === r.id} onClick={() => act(r, { dueAt: tomorrow10() })} title="Move to tomorrow 10 AM">Tomorrow</button>
                  </>
                ) : (
                  <button type="button" className="btn btn-ghost btn-sm" disabled={busy === r.id} onClick={() => act(r, { status: 'open' })}>Reopen</button>
                )}
                <button type="button" className="btn btn-ghost btn-sm" aria-label="Delete reminder" disabled={busy === r.id} onClick={() => window.confirm('Delete this reminder?') && act(r, null)}>✕</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Form to add a reminder to a lead. */
export function AddReminderForm({ leadId, defaultAssignee, onAdded, postPath }: { leadId: number; defaultAssignee: number | null; onAdded: () => void; postPath?: string }) {
  const { api } = useAdmin();
  const [owners, setOwners] = useState<{ id: number; name: string }[]>([]);
  const [due, setDue] = useState(defaultDueLocal());
  const [note, setNote] = useState('');
  const [assignee, setAssignee] = useState<string>(defaultAssignee ? String(defaultAssignee) : '');
  const [error, setError] = useState('');
  useEffect(() => { api<{ items: { id: number; name: string }[] }>('/users/assignable').then((d) => setOwners(d.items)).catch(() => {}); }, [api]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!due) return setError('Choose a date and time');
    setError('');
    try {
      await api(postPath || `/leads/${leadId}/reminders`, { method: 'POST', body: JSON.stringify({ dueAt: localToIso(due), note: note || null, assignedTo: assignee ? Number(assignee) : null }) });
      setNote('');
      setDue(defaultDueLocal());
      onAdded();
      announceReminderChange();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="form" onSubmit={submit} style={{ gap: '0.75rem' }}>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="form-row">
        <div className="field"><label htmlFor="rd">Remind on</label><input id="rd" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} required /></div>
        <div className="field"><label htmlFor="ra">Assign to</label>
          <select id="ra" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Lead owner (or me)</option>
            {owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
      </div>
      <div className="field"><label htmlFor="rn">What needs doing?</label><input id="rn" type="text" maxLength={500} placeholder="e.g. Call back about the proposal" value={note} onChange={(e) => setNote(e.target.value)} /></div>
      <div className="btn-row" style={{ gap: '0.4rem' }}>
        <button className="btn btn-primary btn-sm" type="submit">Add reminder</button>
        {[['In 1 hour', 3600_000], ['In 3 days', 3 * 86_400_000], ['Next week', 7 * 86_400_000]].map(([label, ms]) => (
          <button key={label as string} type="button" className="btn btn-ghost btn-sm" onClick={() => {
            const d = new Date(Date.now() + (ms as number));
            if ((ms as number) >= 86_400_000) d.setHours(10, 0, 0, 0);
            const pad = (n: number) => String(n).padStart(2, '0');
            setDue(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
          }}>{label as string}</button>
        ))}
      </div>
    </form>
  );
}

/** "My reminders" panel: overdue + due in the next 24 hours, for the signed-in user (or the whole team). */
export function MyRemindersPanel({ listPath = '/reminders', basePath = '/reminders', title = 'Follow-up reminders' }: { listPath?: string; basePath?: string; title?: string } = {}) {
  const { api, can } = useAdmin();
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [items, setItems] = useState<Reminder[] | null>(null);
  const load = useCallback(() => {
    Promise.all([
      api<{ items: Reminder[] }>(`${listPath}?scope=${scope}&due=overdue`),
      api<{ items: Reminder[] }>(`${listPath}?scope=${scope}&due=today`),
    ]).then(([a, b]) => setItems([...a.items, ...b.items])).catch(() => setItems([]));
  }, [api, scope, listPath]);
  useEffect(() => {
    load();
    window.addEventListener(REMINDER_EVENT, load);
    return () => window.removeEventListener(REMINDER_EVENT, load);
  }, [load]);

  const overdue = items?.filter((i) => i.overdue).length ?? 0;
  return (
    <section className="panel" aria-labelledby="my-rem-h" style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h2 id="my-rem-h" style={{ margin: 0 }}>
          {title} {overdue > 0 && <span className="count-badge danger">{overdue} overdue</span>}
        </h2>
        <div className="pipeline" role="group" aria-label="Whose reminders">
          <button type="button" aria-pressed={scope === 'mine'} onClick={() => setScope('mine')}>Mine</button>
          <button type="button" aria-pressed={scope === 'all'} onClick={() => setScope('all')}>Whole team</button>
        </div>
      </div>
      <p className="muted" style={{ fontSize: '0.85rem', marginTop: 0 }}>Overdue and due in the next 24 hours. Assignees also get an email when each reminder falls due, plus a morning digest.</p>
      {items === null ? <p role="status">Loading…</p> : <ReminderList items={items} onChange={load} canWrite={can('leads:write')} basePath={basePath} />}
    </section>
  );
}

interface Summary { overdue: number; dueSoon: number; workforce: { overdue: number; dueSoon: number }; latestDue: Reminder[] }

/** Polls reminder counts for the sidebar badge, and pops an in-dashboard (and optional desktop) alert when a reminder falls due. */
export function useReminderAlerts() {
  const { api, can, user } = useAdmin();
  const [summary, setSummary] = useState<Summary>({ overdue: 0, dueSoon: 0, workforce: { overdue: 0, dueSoon: 0 }, latestDue: [] });
  const [toast, setToast] = useState<Reminder[]>([]);
  const seen = useRef<Set<string>>(new Set());
  const enabled = !!user && can('leads:read');

  const poll = useCallback(async () => {
    if (!enabled) return;
    try {
      const s = await api<Summary>('/reminders/summary');
      setSummary({ ...s, workforce: s.workforce || { overdue: 0, dueSoon: 0 } });
      let stored: string[] = [];
      try { stored = JSON.parse(sessionStorage.getItem('agency_seen_reminders_v2') || '[]'); } catch {}
      stored.forEach((id) => seen.current.add(id));
      const key = (r: Reminder) => `${r.kind || 'lead'}-${r.id}`;
      const fresh = s.latestDue.filter((r) => !seen.current.has(key(r)));
      fresh.forEach((r) => seen.current.add(key(r)));
      try { sessionStorage.setItem('agency_seen_reminders_v2', JSON.stringify([...seen.current].slice(-200))); } catch {}
      if (fresh.length) {
        setToast(fresh);
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          fresh.slice(0, 3).forEach((r) => new Notification(`Follow up: ${r.leadName}`, { body: r.note || 'A lead follow-up is due.', tag: `reminder-${r.id}` }));
        }
      }
    } catch {}
  }, [api, enabled]);

  useEffect(() => {
    poll();
    const t = setInterval(poll, 60_000);
    window.addEventListener(REMINDER_EVENT, poll);
    const onFocus = () => poll();
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(t); window.removeEventListener(REMINDER_EVENT, poll); window.removeEventListener('focus', onFocus); };
  }, [poll]);

  return { summary, toast, dismissToast: () => setToast([]), enabled };
}

export function ReminderToast({ items, onClose }: { items: Reminder[]; onClose: () => void }) {
  const [perm, setPerm] = useState<string>(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');
  if (!items.length) return null;
  return (
    <div className="reminder-toast" role="alert">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'start' }}>
        <strong>⏰ {items.length === 1 ? 'A follow-up is due' : `${items.length} follow-ups are due`}</strong>
        <button type="button" onClick={onClose} aria-label="Dismiss" style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
      </div>
      <ul style={{ margin: '0.5rem 0', paddingLeft: '1.1rem' }}>
        {items.slice(0, 4).map((r) => <li key={`${r.kind || 'lead'}-${r.id}`}><Link href={r.link || `/admin/leads/${r.leadId}/`} onClick={onClose}>{r.leadName}</Link>{r.note ? ` — ${r.note}` : ''}</li>)}
      </ul>
      {perm === 'default' && (
        <button type="button" className="btn btn-accent btn-sm" onClick={() => Notification.requestPermission().then(setPerm)}>Also alert me on desktop</button>
      )}
    </div>
  );
}
