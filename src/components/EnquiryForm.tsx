'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { apiFetch, type ApiError } from '@/lib/api';
import { SERVICE_OPTIONS } from '@/lib/services';
import { Icon } from './Icon';
import { readAttribution, trackEvent } from './tracking';

type LeadType = 'enquiry' | 'call_request' | 'proposal_request' | 'similar_project' | 'checklist_download';

interface Props {
  leadType?: LeadType;
  defaultService?: string;
  submitLabel?: string;
  compact?: boolean;
  defaultMessage?: string;
  source?: string;
}

const BUDGETS = ['Under ₹50,000', '₹50,000 – ₹1,50,000', '₹1,50,000 – ₹5,00,000', '₹5,00,000+', 'Monthly retainer', 'Not sure yet'];
const TIMELINES = ['As soon as possible', 'Within 1 month', '1–3 months', '3+ months', 'Just exploring'];
const CONSENT_TEXT = 'I agree to be contacted about this enquiry. My details will be handled as described in the Privacy Policy.';

type Errors = Partial<Record<string, string>>;

function validate(v: Record<string, string>, consent: boolean, needsMessage: boolean): Errors {
  const e: Errors = {};
  if (!v.name || v.name.trim().length < 2) e.name = 'Please enter your name';
  const email = v.email?.trim();
  const phone = v.phone?.trim();
  if (!email && !phone) e.email = 'Please give us an email address or phone number';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Please enter a valid email';
  if (phone && !/^[+()\d\s-]{7,20}$/.test(phone)) e.phone = 'Please enter a valid phone number';
  if (!v.service) e.service = 'Please choose a service';
  if (needsMessage && (!v.message || v.message.trim().length < 10)) e.message = 'Please tell us a little more (at least 10 characters)';
  if (v.website && !/^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(v.website.trim())) e.website = 'Please enter a full URL, e.g. https://example.com';
  if (!consent) e.consent = 'Please confirm we may contact you about this enquiry';
  return e;
}

export function EnquiryForm({ leadType = 'enquiry', defaultService = '', submitLabel, compact = false, defaultMessage = '', source }: Props) {
  const id = useId();
  const [values, setValues] = useState<Record<string, string>>({ name: '', email: '', phone: '', service: defaultService, message: defaultMessage, company: '', website: '', budget: '', timeline: '', preferredContact: '', preferredTime: '', hp: '' });
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [reference, setReference] = useState('');
  const startedAt = useRef(0);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const isCall = leadType === 'call_request';
  const needsMessage = !isCall && leadType !== 'checklist_download';

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validate(next, consent, needsMessage));
  };
  const blur = (k: string) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(values, consent, needsMessage));
  };
  const fieldError = (k: string) => (touched[k] ? errors[k] : undefined);
  const aria = (k: string) => ({ 'aria-invalid': fieldError(k) ? (true as const) : undefined, 'aria-describedby': fieldError(k) ? `${id}-${k}-err` : undefined });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values, consent, needsMessage);
    setErrors(errs);
    setTouched({ name: true, email: true, phone: true, service: true, message: true, website: true, consent: true });
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }
    setStatus('sending');
    setServerError('');
    const attribution = readAttribution();
    const message = values.message.trim() || (isCall ? `Call request${values.preferredTime ? ` — preferred time: ${values.preferredTime}` : ''}.` : 'Checklist download request.');
    try {
      const res = await apiFetch<{ reference: string }>('/leads', {
        method: 'POST',
        body: JSON.stringify({
          leadType,
          name: values.name,
          email: values.email,
          phone: values.phone,
          service: values.service,
          message: message.length >= 10 ? message : `${message} (submitted via website)`,
          company: values.company,
          website: values.website,
          budget: values.budget,
          timeline: values.timeline,
          preferredContact: values.preferredContact,
          preferredTime: values.preferredTime,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          consent: true,
          consentText: CONSENT_TEXT,
          marketingOptIn: marketing,
          source: source || (attribution?.referrer ? 'referral' : 'website'),
          landingPage: attribution?.landingPage || window.location.pathname,
          referrer: attribution?.referrer,
          utm: attribution?.utm,
          hp: values.hp,
          formStartedAt: startedAt.current,
        }),
      });
      setReference(res.reference);
      setStatus('done');
      trackEvent('generate_lead', { lead_type: leadType, service: values.service, page: window.location.pathname });
      requestAnimationFrame(() => successRef.current?.focus());
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.fields) {
        setErrors(apiErr.fields);
        setTouched(Object.fromEntries(Object.keys(apiErr.fields).map((k) => [k, true])));
      }
      setServerError(apiErr.status ? apiErr.message : 'We could not reach our server. Please try again, or contact us directly by email or phone.');
      setStatus('error');
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
    }
  }

  if (status === 'done') {
    return (
      <div className="success-panel" ref={successRef} tabIndex={-1} role="status" aria-live="polite">
        <div className="icon-badge"><Icon name="check" /></div>
        <h3>Thank you, we&apos;ve got it.</h3>
        <p>
          {isCall ? 'We’ll call you back' : 'We’ll reply'} within one business day with suggested next steps.
          {values.email ? ' A confirmation is on its way to your inbox.' : ''}
        </p>
        <p className="muted">Your reference: <strong>{reference}</strong></p>
      </div>
    );
  }

  const errorList = Object.entries(errors).filter(([k]) => touched[k]);

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-describedby={`${id}-req`}>
      <p id={`${id}-req`} className="muted" style={{ fontSize: '0.88rem', margin: 0 }}>
        Fields marked <span className="req">*</span> are required.
      </p>
      {(serverError || (errorList.length > 0 && status !== 'sending')) && (
        <div className="alert alert-error" ref={errorSummaryRef} tabIndex={-1} role="alert">
          <strong>{serverError || 'Please fix the following:'}</strong>
          {errorList.length > 0 && (
            <ul style={{ margin: '0.4rem 0 0' }}>
              {errorList.map(([k, msg]) => (
                <li key={k}><a href={`#${id}-${k}`}>{msg}</a></li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="form-row">
        <div className="field">
          <label htmlFor={`${id}-name`}>Name <span className="req" aria-hidden="true">*</span></label>
          <input id={`${id}-name`} type="text" autoComplete="name" required value={values.name} onChange={set('name')} onBlur={blur('name')} {...aria('name')} />
          {fieldError('name') && <span id={`${id}-name-err`} className="error-text">{fieldError('name')}</span>}
        </div>
        {!compact && (
          <div className="field">
            <label htmlFor={`${id}-company`}>Company</label>
            <input id={`${id}-company`} type="text" autoComplete="organization" value={values.company} onChange={set('company')} />
          </div>
        )}
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor={`${id}-email`}>Business email {!values.phone && <span className="req" aria-hidden="true">*</span>}</label>
          <input id={`${id}-email`} type="email" autoComplete="email" value={values.email} onChange={set('email')} onBlur={blur('email')} {...aria('email')} />
          {fieldError('email') && <span id={`${id}-email-err`} className="error-text">{fieldError('email')}</span>}
        </div>
        <div className="field">
          <label htmlFor={`${id}-phone`}>Phone {isCall && <span className="req" aria-hidden="true">*</span>}</label>
          <input id={`${id}-phone`} type="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} onBlur={blur('phone')} {...aria('phone')} />
          {fieldError('phone') ? <span id={`${id}-phone-err`} className="error-text">{fieldError('phone')}</span> : <span className="hint">Email or phone is enough.</span>}
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${id}-service`}>Service needed <span className="req" aria-hidden="true">*</span></label>
        <select id={`${id}-service`} value={values.service} onChange={set('service')} onBlur={blur('service')} required {...aria('service')}>
          <option value="">Choose a service</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {fieldError('service') && <span id={`${id}-service-err`} className="error-text">{fieldError('service')}</span>}
      </div>

      {isCall && (
        <div className="field">
          <label htmlFor={`${id}-preferredTime`}>Preferred day and time</label>
          <input id={`${id}-preferredTime`} type="text" placeholder="e.g. Tuesday afternoon" value={values.preferredTime} onChange={set('preferredTime')} />
          <span className="hint">We&apos;ll confirm a time by phone or email. Your timezone is detected automatically.</span>
        </div>
      )}

      <div className="field">
        <label htmlFor={`${id}-message`}>
          {isCall ? 'What would you like to discuss?' : 'Short project description'} {needsMessage && <span className="req" aria-hidden="true">*</span>}
        </label>
        <textarea id={`${id}-message`} value={values.message} onChange={set('message')} onBlur={blur('message')} placeholder="What do you want to achieve? What exists today?" {...aria('message')} />
        {fieldError('message') && <span id={`${id}-message-err`} className="error-text">{fieldError('message')}</span>}
      </div>

      {!compact && (
        <>
          <div className="field">
            <label htmlFor={`${id}-website`}>Current website</label>
            <input id={`${id}-website`} type="url" placeholder="https://" autoComplete="url" value={values.website} onChange={set('website')} onBlur={blur('website')} {...aria('website')} />
            {fieldError('website') && <span id={`${id}-website-err`} className="error-text">{fieldError('website')}</span>}
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor={`${id}-budget`}>Budget range</label>
              <select id={`${id}-budget`} value={values.budget} onChange={set('budget')}>
                <option value="">Prefer not to say</option>
                {BUDGETS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor={`${id}-timeline`}>Desired timeline</label>
              <select id={`${id}-timeline`} value={values.timeline} onChange={set('timeline')}>
                <option value="">Not sure</option>
                {TIMELINES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend>Preferred contact method</legend>
            <div className="radio-group">
              {['email', 'phone', 'whatsapp'].map((m) => (
                <label key={m}>
                  <input type="radio" name={`${id}-pc`} value={m} checked={values.preferredContact === m} onChange={set('preferredContact')} />
                  {m === 'whatsapp' ? 'WhatsApp' : m[0].toUpperCase() + m.slice(1)}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}

      {/* Spam honeypot: hidden from people and assistive tech, often filled by bots. */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor={`${id}-hp`}>Leave this field empty</label>
        <input id={`${id}-hp`} type="text" tabIndex={-1} autoComplete="off" value={values.hp} onChange={set('hp')} />
      </div>

      <div className="field">
        <label className="checkbox" htmlFor={`${id}-consent`}>
          <input
            id={`${id}-consent`}
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              setTouched((t) => ({ ...t, consent: true }));
              setErrors(validate(values, e.target.checked, needsMessage));
            }}
            {...aria('consent')}
          />
          <span>
            I agree to be contacted about this enquiry. My details will be handled as described in the <Link href="/privacy-policy/">Privacy Policy</Link>. <span className="req" aria-hidden="true">*</span>
          </span>
        </label>
        {fieldError('consent') && <span id={`${id}-consent-err`} className="error-text">{fieldError('consent')}</span>}
        <label className="checkbox" htmlFor={`${id}-mkt`}>
          <input id={`${id}-mkt`} type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
          <span>Optional: send me occasional practical insights. Unsubscribe any time.</span>
        </label>
      </div>

      <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : submitLabel || (isCall ? 'Request a call' : 'Send enquiry')}
        {status !== 'sending' && <Icon name="arrow" size={18} />}
      </button>
    </form>
  );
}
