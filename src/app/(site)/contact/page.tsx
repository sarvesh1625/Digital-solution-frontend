import { PageHero } from '@/components/PageHero';
import { EnquiryForm } from '@/components/EnquiryForm';
import { Icon } from '@/components/Icon';
import { pageMetadata } from '@/lib/seo';
import { site, whatsappLink, hasRealEmail } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Contact us & book a discovery call',
  description: 'Book a free discovery call or send us your project details. Call, email, WhatsApp or use the enquiry form; we reply within one business day.',
  path: '/contact/',
});

const TYPES = ['enquiry', 'call_request', 'proposal_request', 'similar_project'] as const;

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const typeParam = typeof sp.type === 'string' ? sp.type : '';
  const leadType = (TYPES as readonly string[]).includes(typeParam) ? (typeParam as (typeof TYPES)[number]) : 'enquiry';
  const project = typeof sp.project === 'string' ? sp.project.slice(0, 120) : '';
  const defaultMessage = leadType === 'similar_project' && project ? `I'd like to discuss a project similar to ${project}. ` : '';

  return (
    <>
      <PageHero crumbs={[{ name: 'Contact', path: '/contact/' }]} eyebrow="Contact" title="Let’s talk about what you want to achieve." lead="Book a free 30-minute discovery call, or send a few details and we’ll reply within one business day with suggested next steps." />
      <section className="section">
        <div className="container split wide-left">
          <div className="form-card">
            <h2 style={{ fontSize: '1.7rem' }}>Send an enquiry</h2>
            <EnquiryForm leadType={leadType === 'call_request' ? 'enquiry' : leadType} defaultMessage={defaultMessage} source="contact" />
          </div>
          <aside style={{ display: 'grid', gap: '1.25rem' }} aria-label="Other ways to reach us">
            <div className="card" id="book">
              <span className="icon-badge"><Icon name="clock" /></span>
              <h2 style={{ fontSize: '1.4rem' }}>Book a discovery call</h2>
              {site.bookingUrl ? (
                <>
                  <p className="muted">Pick a time that suits you. Times are shown in your timezone, and you can reschedule or cancel from your confirmation email.</p>
                  <a className="btn btn-primary" href={site.bookingUrl} target="_blank" rel="noopener" data-cta="booking">Choose a time <Icon name="arrow" size={18} /></a>
                </>
              ) : (
                <>
                  <p className="muted">Tell us when suits you and we&apos;ll confirm a time by phone or email.</p>
                  <EnquiryForm leadType="call_request" compact submitLabel="Request a call" source="contact:call" />
                </>
              )}
            </div>
            <div className="card">
              <h2 style={{ fontSize: '1.4rem' }}>Talk to us directly</h2>
              <ul className="check-list">
                <li><Icon name="call" size={18} />{site.phoneLink ? <a href={`tel:${site.phoneLink}`}>{site.phone}</a> : site.phone}</li>
                <li><Icon name="mail" size={18} />{hasRealEmail ? <a href={`mailto:${site.email}`}>{site.email}</a> : site.email}</li>
                {site.whatsapp && <li><Icon name="whatsapp" size={18} /><a href={whatsappLink()} target="_blank" rel="noopener">Message us on WhatsApp</a></li>}
                <li><Icon name="home" size={18} />{site.address}</li>
                <li><Icon name="clock" size={18} />{site.hours}</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
