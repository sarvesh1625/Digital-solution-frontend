'use client';

import Script from 'next/script';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { captureAttribution, trackEvent } from './tracking';

const CONSENT_KEY = 'agency_cookie_consent_v1';
type Consent = 'accepted' | 'rejected' | null;

/** Cookie consent + Google Analytics (loaded only after consent) + attribution capture + click tracking. */
export function SiteScripts({ gaId }: { gaId: string }) {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setConsent((localStorage.getItem(CONSENT_KEY) as Consent) || null);
    } catch {}
    setReady(true);
    const open = () => setConsent(null);
    window.addEventListener('open-cookie-settings', open);
    return () => window.removeEventListener('open-cookie-settings', open);
  }, []);

  useEffect(() => {
    captureAttribution();
  }, [pathname]);

  // Track conversion-intent clicks (call, email, WhatsApp, booking) site-wide.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('tel:')) trackEvent('click_call', { location: pathname });
      else if (href.startsWith('mailto:')) trackEvent('click_email', { location: pathname });
      else if (href.includes('wa.me')) trackEvent('click_whatsapp', { location: pathname });
      else if (a.dataset.cta) trackEvent('cta_click', { cta: a.dataset.cta, location: pathname });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [pathname]);

  const choose = (value: Exclude<Consent, null>) => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {}
    setConsent(value);
  };

  return (
    <>
      {gaId && consent === 'accepted' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {ready && consent === null && (
        <div className="cookie" role="region" aria-label="Cookie preferences">
          <p>
            We use essential cookies to run this site. With your permission we&apos;d also use analytics cookies to understand which pages help visitors. See our{' '}
            <Link href="/cookie-policy/">cookie policy</Link>.
          </p>
          <div className="btn-row">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => choose('accepted')}>
              Accept analytics
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => choose('rejected')}>
              Essential only
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => {
        try {
          localStorage.removeItem(CONSENT_KEY);
        } catch {}
        window.dispatchEvent(new Event('open-cookie-settings'));
      }}
      style={{ background: 'none', border: 0, color: 'inherit', font: 'inherit', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}
    >
      Cookie settings
    </button>
  );
}
