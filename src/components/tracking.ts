'use client';

// First-touch attribution: remember UTM params and the landing page for the session so
// the enquiry form can record where a lead came from even after the visitor navigates.
const KEY = 'agency_attribution';

export interface Attribution {
  utm: { source?: string; medium?: string; campaign?: string; term?: string; content?: string };
  landingPage?: string;
  referrer?: string;
}

export function captureAttribution() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const existing = readAttribution();
  const utm = {
    source: params.get('utm_source') || undefined,
    medium: params.get('utm_medium') || undefined,
    campaign: params.get('utm_campaign') || undefined,
    term: params.get('utm_term') || undefined,
    content: params.get('utm_content') || undefined,
  };
  const hasUtm = Object.values(utm).some(Boolean);
  if (existing && !hasUtm) return;
  const data: Attribution = {
    utm: hasUtm ? utm : existing?.utm || {},
    landingPage: existing?.landingPage || window.location.pathname,
    referrer: existing?.referrer || (document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : undefined),
  };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function readAttribution(): Attribution | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** Sends an analytics event if GA has been loaded with consent; otherwise does nothing. */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') window.gtag('event', name, params);
}
