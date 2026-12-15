'use client';

import { useId, useState } from 'react';
import { apiFetch, type ApiError } from '@/lib/api';

export function NewsletterForm() {
  const id = useId();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState('');
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'ok' | 'error'; msg?: string }>({ kind: 'idle' });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setState({ kind: 'error', msg: 'Please enter a valid email.' });
    if (!consent) return setState({ kind: 'error', msg: 'Please tick the box to confirm you want our newsletter.' });
    setState({ kind: 'sending' });
    try {
      await apiFetch('/newsletter', { method: 'POST', body: JSON.stringify({ email, consent: true, source: 'footer', hp }) });
      setState({ kind: 'ok', msg: 'You’re subscribed. Thanks!' });
      setEmail('');
    } catch (err) {
      setState({ kind: 'error', msg: (err as ApiError).status ? (err as ApiError).message : 'Could not subscribe right now. Please try again later.' });
    }
  }

  return (
    <form onSubmit={submit} noValidate className="newsletter">
      <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
      <input id={`${id}-email`} type="email" placeholder="you@company.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby={`${id}-msg`} />
      <button className="btn btn-accent btn-sm" type="submit" disabled={state.kind === 'sending'} style={{ minHeight: 48 }}>
        {state.kind === 'sending' ? 'Subscribing…' : 'Subscribe'}
      </button>
      <div className="hp-field" aria-hidden="true">
        <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-label="Leave empty" />
      </div>
      <label className="checkbox" htmlFor={`${id}-c`}>
        <input id={`${id}-c`} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>Send me one practical email a month. Unsubscribe any time.</span>
      </label>
      <p id={`${id}-msg`} role="status" aria-live="polite" style={{ margin: 0, fontSize: '0.9rem', color: state.kind === 'error' ? '#ffb4ab' : 'var(--lime)' }}>
        {state.msg}
      </p>
    </form>
  );
}
