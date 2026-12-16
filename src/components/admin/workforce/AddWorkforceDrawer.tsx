'use client';

import { useEffect, useRef, useState } from 'react';
import type { ApiError } from '@/lib/api';
import { useAdmin } from '../AdminContext';
import { announceReminderChange, defaultDueLocal, localToIso } from '../Reminders';
import { WorkforceFields, emptyWf, toPayload, validateWf, type WfFormValues } from './WorkforceForm';
import type { WfMeta } from './shared';

export function AddWorkforceDrawer({ meta, onClose, onCreated }: { meta: WfMeta; onClose: () => void; onCreated: (id: number, addAnother: boolean) => void }) {
  const { api, user } = useAdmin();
  const [v, setV] = useState<WfFormValues>(emptyWf(user?.id));
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [withReminder, setWithReminder] = useState(true);
  const [rem, setRem] = useState({ due: defaultDueLocal(), note: 'Follow up to complete registration' });
  const addAnother = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLInputElement>('#wf-name')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (patch: Partial<WfFormValues>) => {
    setV((cur) => ({ ...cur, ...patch }));
    setFields((f) => { const n = { ...f }; Object.keys(patch).forEach((k) => delete n[k]); return n; });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const f = validateWf(v);
    setFields(f);
    if (Object.keys(f).length) return;
    setBusy(true);
    setError('');
    try {
      const res = await api<{ item: { id: number } }>('/workforce', {
        method: 'POST',
        body: JSON.stringify({ ...toPayload(v), reminder: withReminder && !v.registered ? { dueAt: localToIso(rem.due), note: rem.note || null } : null }),
      });
      announceReminderChange();
      if (addAnother.current) {
        // Keep date, type, location and owner for fast data entry of a batch.
        setV({ ...emptyWf(user?.id), leadDate: v.leadDate, personType: v.personType, location: v.location, ownerId: v.ownerId, source: v.source });
        ref.current?.querySelector<HTMLInputElement>('#wf-name')?.focus();
      }
      onCreated(res.item.id, addAnother.current);
    } catch (err) {
      setError((err as ApiError).message);
      setFields((err as ApiError).fields || {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="wf-add-h" ref={ref}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 id="wf-add-h" style={{ fontFamily: 'var(--font-sans)', fontSize: '1.35rem', fontWeight: 700, margin: 0 }}>Add workforce lead</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>
        <form className="form" onSubmit={submit} noValidate>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <WorkforceFields v={v} set={set} fields={fields} meta={meta} />
          {!v.registered && (
            <fieldset className="panel" style={{ margin: 0 }}>
              <legend className="sr-only">Follow-up reminder</legend>
              <label className="checkbox" style={{ marginBottom: withReminder ? '0.75rem' : 0 }}><input type="checkbox" checked={withReminder} onChange={(e) => setWithReminder(e.target.checked)} /><span><strong>Set a follow-up reminder</strong></span></label>
              {withReminder && (
                <div className="form-row">
                  <div className="field"><label htmlFor="wf-due">Remind on</label><input id="wf-due" type="datetime-local" value={rem.due} onChange={(e) => setRem({ ...rem, due: e.target.value })} /></div>
                  <div className="field"><label htmlFor="wf-rnote">Reminder note</label><input id="wf-rnote" type="text" maxLength={500} value={rem.note} onChange={(e) => setRem({ ...rem, note: e.target.value })} /></div>
                </div>
              )}
            </fieldset>
          )}
          <div className="btn-row">
            <button className="btn btn-primary" type="submit" disabled={busy} onClick={() => (addAnother.current = false)}>{busy ? 'Saving…' : 'Save lead'}</button>
            <button className="btn btn-ghost" type="submit" disabled={busy} onClick={() => (addAnother.current = true)}>Save & add another</button>
          </div>
        </form>
      </div>
    </div>
  );
}
