'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/lib/api';
import { useAdmin, fmtDate, ErrorBox } from '@/components/admin/AdminContext';
import { AddReminderForm, ReminderList, REMINDER_EVENT, type Reminder } from '@/components/admin/Reminders';
import { WorkforceFields, fromLead, toPayload, validateWf, type WfFormValues } from '@/components/admin/workforce/WorkforceForm';
import { RegisteredBadge, TypeBadge, WorkforceTabs, fmtDay, useWfMeta, waLink, type WorkforceLead } from '@/components/admin/workforce/shared';

interface Note { id: number; kind: string; body: string; authorName: string; createdAt: string }

export default function WorkforceLeadPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { api, can } = useAdmin();
  const canWrite = can('leads:write');
  const meta = useWfMeta();
  const [lead, setLead] = useState<WorkforceLead | null>(null);
  const [v, setV] = useState<WfFormValues | null>(null);
  const [dirty, setDirty] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const [note, setNote] = useState({ kind: 'call', body: '' });

  const load = useCallback(() => {
    api<{ item: WorkforceLead; notes: Note[]; reminders: Reminder[] }>(`/workforce/${id}`).then((d) => {
      setLead(d.item);
      setV(fromLead(d.item));
      setDirty(false);
      setNotes(d.notes);
      setReminders(d.reminders);
    }).catch((e) => setError(e.message));
  }, [api, id]);

  useEffect(() => {
    load();
    window.addEventListener(REMINDER_EVENT, load);
    return () => window.removeEventListener(REMINDER_EVENT, load);
  }, [load]);

  const flash = (m: string) => { setSaved(m); setTimeout(() => setSaved(''), 2500); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!v) return;
    const f = validateWf(v);
    setFields(f);
    if (Object.keys(f).length) return;
    try {
      await api(`/workforce/${id}`, { method: 'PATCH', body: JSON.stringify(toPayload(v)) });
      flash('Saved');
      load();
    } catch (err) { setError((err as ApiError).message); setFields((err as ApiError).fields || {}); }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.body.trim()) return;
    try { await api(`/workforce/${id}/notes`, { method: 'POST', body: JSON.stringify(note) }); setNote({ ...note, body: '' }); load(); } catch (err) { setError((err as Error).message); }
  }

  async function remove() {
    if (!window.confirm('Delete this lead and all its notes and reminders?')) return;
    try { await api(`/workforce/${id}`, { method: 'DELETE' }); router.push('/admin/workforce/'); } catch (err) { setError((err as Error).message); }
  }

  if (!lead || !v) return <><ErrorBox error={error} /><p role="status">Loadingâ€¦</p></>;
  return (
    <>
      <p><Link href="/admin/workforce/">â† Workforce leads</Link></p>
      <div className="admin-top">
        <div>
          <h1 style={{ marginBottom: '0.3rem' }}>{lead.name}</h1>
          <div className="btn-row" style={{ gap: '0.4rem', alignItems: 'center' }}>
            <TypeBadge type={lead.personType} /> <RegisteredBadge registered={lead.registered} />
            <span className="muted" style={{ fontSize: '0.88rem' }}>{lead.reference} Â· lead date {fmtDay(lead.leadDate)}{lead.registeredAt ? ` Â· registered ${fmtDate(lead.registeredAt)}` : ''}</span>
          </div>
        </div>
        {lead.phone && (
          <div className="btn-row">
            <a className="btn btn-ghost btn-sm" href={`tel:${lead.phone}`}>Call {lead.phone}</a>
            <a className="btn btn-ghost btn-sm" href={waLink(lead.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        )}
      </div>
      <WorkforceTabs />
      <ErrorBox error={error} />
      {saved && <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>{saved}</div>}

      <div className="grid grid-2">
        <form className="panel form" onSubmit={save} noValidate>
          <h2>Details</h2>
          <WorkforceFields v={v} set={(p) => { setV({ ...v, ...p }); setDirty(true); }} fields={fields} meta={meta} disabled={!canWrite} />
          {canWrite && (
            <div className="btn-row" style={{ alignItems: 'center' }}>
              <button className="btn btn-primary btn-sm" type="submit" disabled={!dirty}>Save changes</button>
              {dirty && <span className="muted" style={{ fontSize: '0.85rem' }}>Unsaved changes</span>}
            </div>
          )}
        </form>
        <div style={{ display: 'grid', gap: '1.25rem', alignContent: 'start' }}>
          <div className="panel">
            <h2>Follow-ups & reminders</h2>
            <ReminderList items={reminders} showLead={false} onChange={load} canWrite={canWrite} basePath="/workforce/reminders" />
            {canWrite && (
              <>
                <h3 style={{ fontSize: '0.95rem', margin: '1.25rem 0 0.5rem' }}>Add a reminder</h3>
                <AddReminderForm leadId={lead.id} defaultAssignee={lead.ownerId} onAdded={load} postPath={`/workforce/${lead.id}/reminders`} />
              </>
            )}
          </div>
          <div className="panel">
            <h2>Activity</h2>
            {canWrite && (
              <form className="form" onSubmit={addNote} style={{ marginBottom: '1.25rem' }}>
                <div className="field"><label htmlFor="wnk">Type</label><select id="wnk" value={note.kind} onChange={(e) => setNote({ ...note, kind: e.target.value })}>{[['call', 'Call'], ['whatsapp', 'WhatsApp'], ['visit', 'Visit'], ['note', 'Note']].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
                <div className="field"><label htmlFor="wnb">What happened?</label><textarea id="wnb" style={{ minHeight: 80 }} value={note.body} onChange={(e) => setNote({ ...note, body: e.target.value })} /></div>
                <div><button className="btn btn-primary btn-sm" type="submit">Add to timeline</button></div>
              </form>
            )}
            <ul className="timeline">
              {notes.map((n) => <li key={n.id}><div className="meta">{n.kind.replace('_', ' ')} Â· {n.authorName} Â· {fmtDate(n.createdAt, true)}</div><div style={{ whiteSpace: 'pre-wrap' }}>{n.body}</div></li>)}
            </ul>
          </div>
        </div>
      </div>
      {can('users:manage') && (
        <div style={{ marginTop: '2rem' }}>
          <button className="btn btn-ghost btn-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={remove} type="button">Delete lead</button>
        </div>
      )}
    </>
  );
}
'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '@/lib/api';
import { useAdmin, fmtDate, ErrorBox } from '@/components/admin/AdminContext';
import { AddReminderForm, ReminderList, REMINDER_EVENT, type Reminder } from '@/components/admin/Reminders';
import { WorkforceFields, fromLead, toPayload, validateWf, type WfFormValues } from '@/components/admin/workforce/WorkforceForm';
import { KindBadge, RegisteredBadge, TypeBadge, WorkforceTabs, fmtDay, useWfMeta, waLink, type WorkforceLead } from '@/components/admin/workforce/shared';

interface Note { id: number; kind: string; body: string; authorName: string; createdAt: string }

export default function WorkforceLeadPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { api, can } = useAdmin();
  const canWrite = can('leads:write');
  const meta = useWfMeta();
  const [lead, setLead] = useState<WorkforceLead | null>(null);
  const [v, setV] = useState<WfFormValues | null>(null);
  const [dirty, setDirty] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const [note, setNote] = useState({ kind: 'call', body: '' });

  const load = useCallback(() => {
    api<{ item: WorkforceLead; notes: Note[]; reminders: Reminder[] }>(`/workforce/${id}`).then((d) => {
      setLead(d.item);
      setV(fromLead(d.item));
      setDirty(false);
      setNotes(d.notes);
      setReminders(d.reminders);
    }).catch((e) => setError(e.message));
  }, [api, id]);

  useEffect(() => {
    load();
    window.addEventListener(REMINDER_EVENT, load);
    return () => window.removeEventListener(REMINDER_EVENT, load);
  }, [load]);

  const flash = (m: string) => { setSaved(m); setTimeout(() => setSaved(''), 2500); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!v) return;
    const f = validateWf(v);
    setFields(f);
    if (Object.keys(f).length) return;
    try {
      await api(`/workforce/${id}`, { method: 'PATCH', body: JSON.stringify(toPayload(v)) });
      flash('Saved');
      load();
    } catch (err) { setError((err as ApiError).message); setFields((err as ApiError).fields || {}); }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.body.trim()) return;
    try { await api(`/workforce/${id}/notes`, { method: 'POST', body: JSON.stringify(note) }); setNote({ ...note, body: '' }); load(); } catch (err) { setError((err as Error).message); }
  }

  async function remove() {
    if (!window.confirm('Delete this lead and all its notes and reminders?')) return;
    try { await api(`/workforce/${id}`, { method: 'DELETE' }); router.push('/admin/workforce/'); } catch (err) { setError((err as Error).message); }
  }

  if (!lead || !v) return <><ErrorBox error={error} /><p role="status">Loading…</p></>;
  return (
    <>
      <p><Link href="/admin/workforce/">← Workforce leads</Link></p>
      <div className="admin-top">
        <div>
          <h1 style={{ marginBottom: '0.3rem' }}>{lead.name}</h1>
          <div className="btn-row" style={{ gap: '0.4rem', alignItems: 'center' }}>
            <TypeBadge type={lead.personType} /> <RegisteredBadge registered={lead.registered} />
            <span className="muted" style={{ fontSize: '0.88rem' }}>{lead.reference} · lead date {fmtDay(lead.leadDate)}{lead.registeredAt ? ` · registered ${fmtDate(lead.registeredAt)}` : ''}</span>
          </div>
        </div>
        {lead.phone && (
          <div className="btn-row">
            <a className="btn btn-ghost btn-sm" href={`tel:${lead.phone}`}>Call {lead.phone}</a>
            <a className="btn btn-ghost btn-sm" href={waLink(lead.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        )}
      </div>
      <WorkforceTabs />
      <ErrorBox error={error} />
      {saved && <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>{saved}</div>}

      <div className="grid grid-2">
        <form className="panel form" onSubmit={save} noValidate>
          <h2>Details</h2>
          <WorkforceFields v={v} set={(p) => { setV({ ...v, ...p }); setDirty(true); }} fields={fields} meta={meta} disabled={!canWrite} />
          {canWrite && (
            <div className="btn-row" style={{ alignItems: 'center' }}>
              <button className="btn btn-primary btn-sm" type="submit" disabled={!dirty}>Save changes</button>
              {dirty && <span className="muted" style={{ fontSize: '0.85rem' }}>Unsaved changes</span>}
            </div>
          )}
        </form>
        <div style={{ display: 'grid', gap: '1.25rem', alignContent: 'start' }}>
          <div className="panel">
            <h2>Follow-ups & reminders</h2>
            <ReminderList items={reminders} showLead={false} onChange={load} canWrite={canWrite} basePath="/workforce/reminders" />
            {canWrite && (
              <>
                <h3 style={{ fontSize: '0.95rem', margin: '1.25rem 0 0.5rem' }}>Add a reminder</h3>
                <AddReminderForm leadId={lead.id} defaultAssignee={lead.ownerId} onAdded={load} postPath={`/workforce/${lead.id}/reminders`} />
              </>
            )}
          </div>
          <div className="panel" id="history">
            <h2>Interaction history <span className="muted" style={{ fontSize: '0.85rem', fontWeight: 400 }}>· {notes.filter((n) => n.kind !== 'status_change').length} interactions</span></h2>
            {canWrite && (
              <form className="form" onSubmit={addNote} style={{ marginBottom: '1.25rem' }}>
                <div className="field"><label htmlFor="wnk">Type</label><select id="wnk" value={note.kind} onChange={(e) => setNote({ ...note, kind: e.target.value })}>{[['call', 'Call'], ['whatsapp', 'WhatsApp'], ['visit', 'Visit'], ['note', 'Note']].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
                <div className="field"><label htmlFor="wnb">What happened?</label><textarea id="wnb" style={{ minHeight: 80 }} value={note.body} onChange={(e) => setNote({ ...note, body: e.target.value })} /></div>
                <div><button className="btn btn-primary btn-sm" type="submit">Log interaction</button></div>
              </form>
            )}
            <ul className="timeline">
              {notes.map((n) => <li key={n.id}><div className="meta"><KindBadge kind={n.kind} /> · {n.authorName} · {fmtDate(n.createdAt, true)}</div><div style={{ whiteSpace: 'pre-wrap' }}>{n.body}</div></li>)}
            </ul>
          </div>
        </div>
      </div>
      {can('users:manage') && (
        <div style={{ marginTop: '2rem' }}>
          <button className="btn btn-ghost btn-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={remove} type="button">Delete lead</button>
        </div>
      )}
    </>
  );
}
