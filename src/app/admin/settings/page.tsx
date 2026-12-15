'use client';

import { useEffect, useState } from 'react';
import type { ApiError } from '@/lib/api';
import { useAdmin, ErrorBox } from '@/components/admin/AdminContext';

const LABELS: Record<string, { title: string; help: string }> = {
  consent_text: { title: 'Consent text', help: 'Wording recorded with each enquiry. Keep it in sync with the form.' },
  lead_routing: { title: 'Lead routing', help: 'defaultOwnerId (user id) and byService: { "SEO": 3 } to auto-assign new leads.' },
  email_templates: { title: 'Email templates', help: 'Subjects and response-time promises used in confirmation emails.' },
  redirects: { title: 'Redirects', help: 'List of { "from": "/old/", "to": "/new/" }. Add them to next.config.ts redirects when deploying.' },
  integrations: { title: 'Integrations', help: 'Non-secret IDs only (GA4 ID, booking URL). API secrets belong in server environment variables.' },
};

export default function SettingsAdmin() {
  const { api } = useAdmin();
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  useEffect(() => {
    api<{ settings: Record<string, unknown> }>('/settings').then((d) => setValues(Object.fromEntries(Object.entries(d.settings).map(([k, v]) => [k, JSON.stringify(v, null, 2)])))).catch((e) => setError(e.message));
  }, [api]);

  async function save(key: string) {
    setError(null);
    let value: unknown;
    try { value = JSON.parse(values[key]); } catch { return setError(`${LABELS[key].title}: not valid JSON`); }
    try { await api(`/settings/${key}`, { method: 'PUT', body: JSON.stringify({ value }) }); setSaved(key); setTimeout(() => setSaved(''), 2000); }
    catch (err) { setError((err as ApiError).message); }
  }

  return (
    <>
      <div className="admin-top"><h1>Settings</h1></div>
      <ErrorBox error={error} />
      <div className="grid grid-2">
        {Object.keys(LABELS).map((k) => (
          <div key={k} className="panel form">
            <h2>{LABELS[k].title}</h2>
            <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>{LABELS[k].help}</p>
            <label htmlFor={`s-${k}`} className="sr-only">{LABELS[k].title}</label>
            <textarea id={`s-${k}`} style={{ fontFamily: 'ui-monospace, monospace', fontSize: '0.85rem', minHeight: 140 }} value={values[k] ?? ''} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
            <div className="btn-row" style={{ alignItems: 'center' }}><button className="btn btn-primary btn-sm" type="button" onClick={() => save(k)}>Save</button>{saved === k && <span role="status" style={{ color: 'var(--accent-ink)' }}>Saved</span>}</div>
          </div>
        ))}
      </div>
    </>
  );
}
