'use client';

import { useEffect, useState } from 'react';
import { useAdmin } from '../AdminContext';
import { SkillsInput } from '../SkillsInput';
import { WF_STATUSES, statusLabel, todayLocal, type WfMeta, type WorkforceLead } from './shared';

export interface WfFormValues {
  leadDate: string;
  name: string;
  phone: string;
  skills: string[];
  location: string;
  age: string;
  personType: 'worker' | 'user';
  registered: boolean;
  status: string;
  note: string;
  source: string;
  ownerId: string;
}

export const emptyWf = (userId?: number): WfFormValues => ({ leadDate: todayLocal(), name: '', phone: '', skills: [], location: '', age: '', personType: 'worker', registered: false, status: 'new', note: '', source: '', ownerId: userId ? String(userId) : '' });

export const fromLead = (l: WorkforceLead): WfFormValues => ({ leadDate: l.leadDate, name: l.name, phone: l.phone || '', skills: l.skills, location: l.location || '', age: l.age?.toString() || '', personType: l.personType, registered: l.registered, status: l.status, note: l.note || '', source: l.source || '', ownerId: l.ownerId ? String(l.ownerId) : '' });

export function toPayload(v: WfFormValues) {
  return {
    leadDate: v.leadDate,
    name: v.name,
    phone: v.phone,
    skills: v.skills,
    location: v.location || null,
    age: v.age ? Number(v.age) : null,
    personType: v.personType,
    registered: v.registered,
    status: v.status,
    note: v.note || null,
    source: v.source || null,
    ownerId: v.ownerId ? Number(v.ownerId) : null,
  };
}

export function validateWf(v: WfFormValues) {
  const f: Record<string, string> = {};
  if (v.name.trim().length < 2) f.name = 'Please enter a name';
  if (!/^[+()\d\s-]{7,20}$/.test(v.phone.trim())) f.phone = 'Please enter a valid phone number';
  if (v.age && (Number(v.age) < 14 || Number(v.age) > 100)) f.age = 'Age must be between 14 and 100';
  if (!v.leadDate) f.leadDate = 'Choose a date';
  return f;
}

const SOURCES = ['Phone call', 'WhatsApp', 'Walk-in', 'Referral', 'Field visit', 'Camp / event', 'Facebook', 'Instagram', 'Website', 'Other'];

/** Shared fields for adding and editing a workforce lead. */
export function WorkforceFields({ v, set, fields, meta, disabled }: { v: WfFormValues; set: (patch: Partial<WfFormValues>) => void; fields: Record<string, string>; meta: WfMeta; disabled?: boolean }) {
  const { api } = useAdmin();
  const [owners, setOwners] = useState<{ id: number; name: string }[]>([]);
  useEffect(() => { api<{ items: { id: number; name: string }[] }>('/users/assignable').then((d) => setOwners(d.items)).catch(() => {}); }, [api]);
  const err = (k: string) => fields[k] && <span className="error-text">{fields[k]}</span>;
  const inp = (k: keyof WfFormValues) => ({
    value: v[k] as string,
    disabled,
    'aria-invalid': fields[k] ? (true as const) : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set({ [k]: e.target.value } as Partial<WfFormValues>),
  });

  return (
    <>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend>Worker or user <span className="req">*</span></legend>
        <div className="pipeline" role="radiogroup">
          {(['worker', 'user'] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={v.personType === t} aria-pressed={v.personType === t} disabled={disabled} onClick={() => set({ personType: t })}>
              {t === 'worker' ? 'Worker / labour' : 'User (hires workers)'}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="form-row">
        <div className="field"><label htmlFor="wf-date">Date <span className="req">*</span></label><input id="wf-date" type="date" {...inp('leadDate')} />{err('leadDate')}</div>
        <div className="field"><label htmlFor="wf-name">Name <span className="req">*</span></label><input id="wf-name" type="text" autoComplete="off" {...inp('name')} />{err('name')}</div>
      </div>
      <div className="form-row">
        <div className="field"><label htmlFor="wf-phone">Phone number <span className="req">*</span></label><input id="wf-phone" type="tel" inputMode="tel" {...inp('phone')} />{err('phone')}</div>
        <div className="field"><label htmlFor="wf-age">Age</label><input id="wf-age" type="number" min={14} max={100} inputMode="numeric" {...inp('age')} />{err('age')}</div>
      </div>
      <div className="field">
        <label htmlFor="wf-location">Location</label>
        <input id="wf-location" type="text" list="wf-locations" placeholder="Area, city" {...inp('location')} />
        <datalist id="wf-locations">{meta.locations.map((l) => <option key={l.name} value={l.name} />)}</datalist>
      </div>
      <SkillsInput id="wf-skills" label={v.personType === 'user' ? 'Skills needed' : 'Skills'} value={v.skills} onChange={(skills) => set({ skills })} suggestions={meta.skillSuggestions} disabled={disabled} />
      <div className="form-row">
        <div className="field">
          <label htmlFor="wf-status">Status</label>
          <select id="wf-status" {...inp('status')} onChange={(e) => set({ status: e.target.value, ...(e.target.value === 'registered' ? { registered: true } : {}) })}>
            {WF_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </div>
        <div className="field">
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Registered?</span>
          <div className="pipeline" role="radiogroup" aria-label="Registered">
            <button type="button" role="radio" aria-checked={v.registered} aria-pressed={v.registered} disabled={disabled} onClick={() => set({ registered: true, status: 'registered' })}>Yes, registered</button>
            <button type="button" role="radio" aria-checked={!v.registered} aria-pressed={!v.registered} disabled={disabled} onClick={() => set({ registered: false, status: v.status === 'registered' ? 'interested' : v.status })}>Not yet</button>
          </div>
        </div>
      </div>
      <div className="form-row">
        <div className="field"><label htmlFor="wf-source">Source</label><select id="wf-source" {...inp('source')}><option value="">—</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="wf-owner">Owner</label><select id="wf-owner" {...inp('ownerId')}><option value="">Unassigned</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></div>
      </div>
      <div className="field"><label htmlFor="wf-note">Note</label><textarea id="wf-note" style={{ minHeight: 90 }} {...inp('note')} /></div>
    </>
  );
}
