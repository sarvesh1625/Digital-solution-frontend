import Link from 'next/link';
import { site, whatsappLink, hasRealEmail } from '@/lib/site';
import { services } from '@/lib/services';
import { industries } from '@/lib/industries';
import { NewsletterForm } from './NewsletterForm';
import { CookieSettingsButton } from './SiteScripts';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="display" style={{ margin: 0 }}>Build it. Launch it. Market it.<br />Manage it. Grow it.</p>
            <div>
              <h2 style={{ fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8e9aad', fontFamily: 'var(--font-sans)' }}>Practical insights, monthly</h2>
              <NewsletterForm />
            </div>
          </div>
          <div>
            <h2>Services</h2>
            <ul>
              {services.map((s) => (
                <li key={s.slug}><Link href={`/${s.slug}/`}>{s.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Industries</h2>
            <ul>
              {industries.map((i) => (
                <li key={i.slug}><Link href={`/industries/#${i.slug}`}>{i.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Company</h2>
            <ul>
              <li><Link href="/about/">About</Link></li>
              <li><Link href="/work/">Work & case studies</Link></li>
              <li><Link href="/process/">Process</Link></li>
              <li><Link href="/pricing-or-packages/">Pricing & packages</Link></li>
              <li><Link href="/insights/">Insights</Link></li>
              <li><Link href="/contact/">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li>{site.phoneLink ? <a href={`tel:${site.phoneLink}`}>{site.phone}</a> : site.phone}</li>
              <li>{hasRealEmail ? <a href={`mailto:${site.email}`}>{site.email}</a> : site.email}</li>
              {site.whatsapp && <li><a href={whatsappLink()} rel="noopener" target="_blank">WhatsApp us</a></li>}
              <li>{site.address}</li>
              <li style={{ color: '#8e9aad' }}>{site.hours}</li>
            </ul>
            {site.social.length > 0 && (
              <>
                <h2 style={{ marginTop: '1.5rem' }}>Follow</h2>
                <ul>
                  {site.social.map((s) => (
                    <li key={s.name}><a href={s.url} rel="noopener" target="_blank">{s.name}</a></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <p style={{ margin: 0 }}>© {year} {site.name}. All rights reserved.</p>
          <ul>
            <li><Link href="/privacy-policy/">Privacy</Link></li>
            <li><Link href="/terms/">Terms</Link></li>
            <li><Link href="/cookie-policy/">Cookies</Link></li>
            <li><CookieSettingsButton /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
