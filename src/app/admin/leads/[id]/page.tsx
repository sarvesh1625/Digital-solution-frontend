'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAdmin, fmtDate, Status, ErrorBox } from '@/components/admin/AdminContext';
import { SkillsInput } from '@/components/admin/SkillsInput';
import { AddReminderForm, ReminderList, REMINDER_EVENT, type Reminder } from '@/components/admin/Reminders';

const LEAD_STATUSES = ['new', 'contacted', 'discovery', 'proposal', 'negotiation', 'won', 'lost'];

interface LeadDetail {
  id: number; reference: string; leadType: string; name: string; email: string | null; phone: string | null; company: string | null; website: string | null; service: string; message: string; budget: string | null; timeline: string | null; preferredContact: string | null; preferredTime: string | null; timezone: string | null; source: string | null; landingPage: string | null; referrer: string | null;
  utm: Record<string, string | null>; consent: boolean; consentText: string; consentAt: string; marketingOptIn: boolean; status: string; qualified: boolean | null; ownerId: number | null; ownerName?: string; nextFollowUpAt: string | null; nextAction: string | null; estimatedValue: number | null; skills: string[]; createdAt: string;
}
interface Note { id: number; kind: string; body: string; authorName: string; createdAt: string }

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { api, can } = useAdmin();
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [value, setValue] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillsDirty, setSkillsDirty] = useState(false);
  const [owners, setOwners] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const [note, setNote] = useState({ kind: 'note', body: '' });
  const canWrite = can('leads:write');

  const load = useCallback(() => {
    api<{ item: LeadDetail; notes: Note[]; reminders: Reminder[] }>(`/leads/${id}`).then((d) => {
      setLead(d.item);
      setNotes(d.notes);
      setReminders(d.reminders || []);
      setValue(d.item.estimatedValue?.toString() || '');
      setSkills(d.item.skills || []);
      setSkillsDirty(false);
    }).catch((e) => setError(e.message));
  }, [api, id]);

  useEffect(() => {
    window.addEventListener(REMINDER_EVENT, load);
    return () => window.removeEventListener(REMINDER_EVENT, load);
  }, [load]);

  useEffect(() => { load(); api<{ items: { id: number; name: string }[] }>('/users/assignable').then((d) => setOwners(d.items)).catch(() => {}); }, [load, api]);

  async function patch(body: Record<string, unknown>, msg = 'Saved') {
    setError(null);
    try {
      await api(`/leads/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
      setSaved(msg);
      setTimeout(() => setSaved(''), 2500);
      load();
    } catch (e) { setError((e as Error).message); }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.body.trim()) return;
    try {
      await api(`/leads/${id}/notes`, { method: 'POST', body: JSON.stringify(note) });
      setNote({ kind: 'note', body: '' });
      load();
    } catch (e) { setError((e as Error).message); }
  }

  async function remove() {
    if (!window.confirm('Permanently delete this lead and its history? Use this for data-deletion requests.')) return;
    try { await api(`/leads/${id}`, { method: 'DELETE' }); router.push('/admin/leads/'); } catch (e) { setError((e as Error).message); }
  }

  if (!lead) return <><ErrorBox error={error} /><p role="status">Loading…</p></>;
  return (
    <>
      <p><Link href="/admin/leads/">← All leads</Link></p>
      <div className="admin-top">
        <div><h1 style={{ marginBottom: '0.25rem' }}>{lead.name}</h1><span className="muted">{lead.reference} · {lead.leadType.replace('_', ' ')} · received {fmtDate(lead.createdAt, true)}</span></div>
        <Status value={lead.status} />
      </div>
      <ErrorBox error={error} />
      {saved && <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>{saved}</div>}

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <h2>Pipeline stage</h2>
        <div className="pipeline" role="group" aria-label="Set stage">
          {LEAD_STATUSES.map((s) => <button key={s} type="button" disabled={!canWrite} aria-pressed={lead.status === s} onClick={() => patch({ status: s }, `Moved to ${s}`)}>{s}</button>)}
        </div>
        <div className="toolbar" style={{ marginTop: '1rem', marginBottom: 0 }}>
          <div className="field"><label htmlFor="owner">Owner</label>
            <select id="owner" disabled={!canWrite} value={lead.ownerId ?? ''} onChange={(e) => patch({ ownerId: e.target.value ? Number(e.target.value) : null }, 'Owner updated')}>
              <option value="">Unassigned</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor="qual">Qualification</label>
            <select id="qual" disabled={!canWrite} value={lead.qualified === null ? '' : String(lead.qualified)} onChange={(e) => patch({ qualified: e.target.value === '' ? null : e.target.value === 'true' })}>
              <option value="">Not assessed</option><option value="true">Qualified</option><option value="false">Unqualified</option>
            </select>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <h2>Skills</h2>
        <SkillsInput id="lead-skills" label="Skills this lead needs" value={skills} disabled={!canWrite} onChange={(v) => { setSkills(v); setSkillsDirty(true); }} />
        {canWrite && (
          <div className="btn-row" style={{ marginTop: '0.75rem', alignItems: 'center' }}>
            <button type="button" className="btn btn-primary btn-sm" disabled={!skillsDirty} onClick={() => patch({ skills }, 'Skills saved')}>Save skills</button>
            {skillsDirty && <span className="muted" style={{ fontSize: '0.85rem' }}>Unsaved changes</span>}
          </div>
        )}
      </div>

      <div className="grid grid-2">
        <div className="panel">
          <h2>Enquiry</h2>
          <dl className="dl">
            <dt>Email</dt><dd>{lead.email ? <a href={`mailto:${lead.email}`}>{lead.email}</a> : '—'}</dd>
            <dt>Phone</dt><dd>{lead.phone ? <a href={`tel:${lead.phone}`}>{lead.phone}</a> : '—'}</dd>
            <dt>Company</dt><dd>{lead.company || '—'}</dd>
            <dt>Website</dt><dd>{lead.website ? <a href={lead.website} target="_blank" rel="noopener noreferrer">{lead.website}</a> : '—'}</dd>
            <dt>Service</dt><dd>{lead.service}</dd>
            <dt>Budget</dt><dd>{lead.budget || '—'}</dd>
            <dt>Timeline</dt><dd>{lead.timeline || '—'}</dd>
            <dt>Prefers</dt><dd>{lead.preferredContact || '—'}{lead.preferredTime ? ` · ${lead.preferredTime}` : ''}{lead.timezone ? ` (${lead.timezone})` : ''}</dd>
            <dt>Message</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{lead.message}</dd>
          </dl>
        </div>
        <div className="panel">
          <h2>Source & consent</h2>
          <dl className="dl">
            <dt>Landing page</dt><dd>{lead.landingPage || '—'}</dd>
            <dt>Source</dt><dd>{lead.source || '—'}</dd>
            <dt>Referrer</dt><dd>{lead.referrer || '—'}</dd>
            <dt>UTM</dt><dd>{Object.entries(lead.utm).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(', ') || '—'}</dd>
            <dt>Consent</dt><dd>{lead.consent ? `Yes, ${fmtDate(lead.consentAt, true)}` : 'No'}</dd>
            <dt>Consent text</dt><dd className="muted">{lead.consentText}</dd>
            <dt>Marketing opt-in</dt><dd>{lead.marketingOptIn ? 'Yes' : 'No'}</dd>
          </dl>
        </div>
        <div className="panel">
          <h2>Follow-up reminders</h2>
          <ReminderList items={reminders} showLead={false} onChange={load} canWrite={canWrite} />
          {canWrite && (
            <>
              <h3 style={{ fontSize: '0.95rem', margin: '1.25rem 0 0.5rem' }}>Add a reminder</h3>
              <AddReminderForm leadId={lead.id} defaultAssignee={lead.ownerId} onAdded={load} />
              <form className="toolbar" style={{ marginTop: '1.25rem', marginBottom: 0 }} onSubmit={(e) => { e.preventDefault(); patch({ estimatedValue: value ? Number(value) : null }, 'Estimated value saved'); }}>
                <div className="field"><label htmlFor="ev">Estimated value (₹)</label><input id="ev" type="number" min={0} value={value} onChange={(e) => setValue(e.target.value)} /></div>
                <button className="btn btn-ghost btn-sm" type="submit" style={{ minHeight: 48 }}>Save value</button>
              </form>
            </>
          )}
        </div>
        <div className="panel">
          <h2>Activity</h2>
          {canWrite && (
            <form className="form" onSubmit={addNote} style={{ marginBottom: '1.25rem' }}>
              <div className="form-row">
                <div className="field"><label htmlFor="nk">Type</label><select id="nk" value={note.kind} onChange={(e) => setNote({ ...note, kind: e.target.value })}>{['note', 'call', 'email', 'meeting', 'proposal'].map((k) => <option key={k}>{k}</option>)}</select></div>
              </div>
              <div className="field"><label htmlFor="nb">Log a call, note or proposal version</label><textarea id="nb" style={{ minHeight: 90 }} value={note.body} onChange={(e) => setNote({ ...note, body: e.target.value })} /></div>
              <button className="btn btn-primary btn-sm" type="submit">Add to timeline</button>
            </form>
          )}
          <ul className="timeline">
            {notes.map((n) => <li key={n.id}><div className="meta">{n.kind.replace('_', ' ')} · {n.authorName} · {fmtDate(n.createdAt, true)}</div><div style={{ whiteSpace: 'pre-wrap' }}>{n.body}</div></li>)}
          </ul>
        </div>
      </div>
      {can('users:manage') && (
        <div style={{ marginTop: '2rem' }}>
          <button className="btn btn-ghost btn-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={remove} type="button">Delete lead (privacy request)</button>
        </div>
      )}
    </>
  );
}
