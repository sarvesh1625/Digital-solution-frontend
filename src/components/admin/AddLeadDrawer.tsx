'use client';

import { useEffect, useRef, useState } from 'react';
import type { ApiError } from '@/lib/api';
import { SERVICE_OPTIONS } from '@/lib/services';
import { useAdmin } from './AdminContext';
import { announceReminderChange, defaultDueLocal, localToIso } from './Reminders';
import { SkillsInput } from './SkillsInput';

const STATUSES = ['new', 'contacted', 'discovery', 'proposal', 'negotiation', 'won', 'lost'];
const SOURCES = ['Phone call', 'Referral', 'WhatsApp', 'Walk-in', 'Email', 'Event / networking', 'LinkedIn', 'Instagram', 'Facebook', 'Google Business Profile', 'Existing client', 'Other'];
const BUDGETS = ['Under ₹50,000', '₹50,000 – ₹1,50,000', '₹1,50,000 – ₹5,00,000', '₹5,00,000+', 'Monthly retainer', 'Not sure yet'];

export function AddLeadDrawer({ onClose, onCreated }: { onClose: () => void; onCreated: (id: number) => void }) {
  const { api, user } = useAdmin();
  const [owners, setOwners] = useState<{ id: number; name: string }[]>([]);
  const [v, setV] = useState({ name: '', email: '', phone: '', company: '', website: '', service: '', source: 'Phone call', message: '', budget: '', timeline: '', preferredContact: '', status: 'new', ownerId: user ? String(user.id) : '', estimatedValue: '' });
  const [consent, setConsent] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [withReminder, setWithReminder] = useState(true);
  const [rem, setRem] = useState({ due: defaultDueLocal(), note: 'First follow-up call' });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api<{ items: { id: number; name: string }[] }>('/users/assignable').then((d) => setOwners(d.items)).catch(() => {});
    firstRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [api, onClose]);

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setV({ ...v, [k]: e.target.value });
    const errKey = k === 'phone' ? 'email' : k;
    if (fields[errKey] || fields[k]) setFields(({ [errKey]: _a, [k]: _b, ...rest }) => rest);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (v.name.trim().length < 2) f.name = 'Please enter a name';
    if (!v.email.trim() && !v.phone.trim()) f.email = 'Add an email address or phone number';
    if (!v.service) f.service = 'Please choose a service';
    if (withReminder && !rem.due) f.reminder = 'Choose when to be reminded';
    setFields(f);
    if (Object.keys(f).length) return;
    setBusy(true);
    setError('');
    try {
      const res = await api<{ item: { id: number } }>('/leads', {
        method: 'POST',
        body: JSON.stringify({
          ...v,
          website: v.website && !/^https?:\/\//i.test(v.website) ? `https://${v.website}` : v.website,
          ownerId: v.ownerId ? Number(v.ownerId) : null,
          estimatedValue: v.estimatedValue ? Number(v.estimatedValue) : null,
          consent,
          skills,
          reminder: withReminder ? { dueAt: localToIso(rem.due), note: rem.note || null } : null,
        }),
      });
      announceReminderChange();
      onCreated(res.item.id);
    } catch (err) {
      setError((err as ApiError).message);
      setFields((err as ApiError).fields || {});
    } finally {
      setBusy(false);
    }
  }

  const err = (k: string) => fields[k] && <span className="error-text">{fields[k]}</span>;

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="add-lead-h">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 id="add-lead-h" style={{ fontFamily: 'var(--font-sans)', fontSize: '1.35rem', fontWeight: 700, margin: 0 }}>Add a lead</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>
        <p className="muted" style={{ fontSize: '0.9rem' }}>For enquiries that came in by phone, WhatsApp, referral, events or walk-ins. Website enquiries are added automatically.</p>
        <form className="form" onSubmit={submit} noValidate>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <div className="form-row">
            <div className="field"><label htmlFor="al-name">Name <span className="req">*</span></label><input ref={firstRef} id="al-name" type="text" value={v.name} onChange={set('name')} aria-invalid={fields.name ? true : undefined} />{err('name')}</div>
            <div className="field"><label htmlFor="al-company">Company</label><input id="al-company" type="text" value={v.company} onChange={set('company')} /></div>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="al-email">Email</label><input id="al-email" type="email" value={v.email} onChange={set('email')} aria-invalid={fields.email ? true : undefined} />{err('email')}</div>
            <div className="field"><label htmlFor="al-phone">Phone</label><input id="al-phone" type="tel" value={v.phone} onChange={set('phone')} aria-invalid={fields.phone ? true : undefined} />{err('phone') || <span className="hint">Email or phone is required.</span>}</div>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="al-service">Service <span className="req">*</span></label>
              <select id="al-service" value={v.service} onChange={set('service')} aria-invalid={fields.service ? true : undefined}><option value="">Choose a service</option>{SERVICE_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select>{err('service')}
            </div>
            <div className="field"><label htmlFor="al-source">Source</label><select id="al-source" value={v.source} onChange={set('source')}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <SkillsInput id="al-skills" label="Skills needed" value={skills} onChange={setSkills} />
          <div className="field"><label htmlFor="al-msg">Notes about their needs</label><textarea id="al-msg" style={{ minHeight: 90 }} value={v.message} onChange={set('message')} /></div>
          <div className="form-row">
            <div className="field"><label htmlFor="al-status">Stage</label><select id="al-status" value={v.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></div>
            <div className="field"><label htmlFor="al-owner">Owner</label><select id="al-owner" value={v.ownerId} onChange={set('ownerId')}><option value="">Unassigned</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></div>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="al-budget">Budget</label><select id="al-budget" value={v.budget} onChange={set('budget')}><option value="">Unknown</option>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select></div>
            <div className="field"><label htmlFor="al-value">Estimated value (₹)</label><input id="al-value" type="number" min={0} value={v.estimatedValue} onChange={set('estimatedValue')} /></div>
          </div>
          <div className="field"><label htmlFor="al-web">Website</label><input id="al-web" type="url" placeholder="https://" value={v.website} onChange={set('website')} />{err('website')}</div>
          <label className="checkbox"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>They agreed to be contacted about this enquiry (recorded with today&apos;s date).</span></label>

          <fieldset className="panel" style={{ margin: 0 }}>
            <legend className="sr-only">Follow-up reminder</legend>
            <label className="checkbox" style={{ marginBottom: withReminder ? '0.75rem' : 0 }}><input type="checkbox" checked={withReminder} onChange={(e) => setWithReminder(e.target.checked)} /><span><strong>Set a follow-up reminder</strong></span></label>
            {withReminder && (
              <div className="form-row">
                <div className="field"><label htmlFor="al-due">Remind on</label><input id="al-due" type="datetime-local" value={rem.due} onChange={(e) => setRem({ ...rem, due: e.target.value })} />{err('reminder')}</div>
                <div className="field"><label htmlFor="al-rnote">Reminder note</label><input id="al-rnote" type="text" maxLength={500} value={rem.note} onChange={(e) => setRem({ ...rem, note: e.target.value })} /></div>
              </div>
            )}
          </fieldset>
          <div className="btn-row">
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Add lead'}</button>
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
