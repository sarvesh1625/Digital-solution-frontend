import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import { Faq } from '@/components/Faq';
import { Icon } from '@/components/Icon';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Pricing & packages',
  description: 'Project pricing for websites, apps and branding; monthly retainers for SEO, social media, ads management and maintenance. Clear inclusions and exclusions.',
  path: '/pricing-or-packages/',
});

// Replace "[PRICE]" with confirmed starting prices before launch.
const packages = [
  { name: 'Launch website', model: 'Project', from: '[PRICE]', items: ['Up to 8 pages', 'Custom design on a CMS', 'Enquiry form with CRM capture', 'SEO foundations and analytics', '30 days post-launch support'], service: '/website-development/' },
  { name: 'Growth retainer', model: 'Monthly', from: '[PRICE]/mo', items: ['SEO or paid ads management', 'Social media: stated monthly posts', 'Conversion tracking and dashboards', 'Monthly report and review call', 'Media spend billed separately'], service: '/digital-marketing/', featured: true },
  { name: 'App or platform', model: 'Project', from: '[PRICE]', items: ['Product discovery and prototype', 'App, API and admin panel', 'QA on real devices', 'Store submission support', 'Maintenance plan available'], service: '/mobile-app-development/' },
];

const care = [
  { name: 'Website care', text: 'Updates, daily backups with tested restores, uptime and security monitoring, small edits.' },
  { name: 'Social media', text: 'Strategy, calendar, design, short-form video, publishing and community management.' },
  { name: 'SEO', text: 'Technical fixes, content, local SEO and monthly reporting.' },
];

const faqs = [
  { q: 'Why don’t you show final prices?', a: 'Scope varies widely. Starting prices give you a sense of scale; your proposal will give a fixed price for an agreed scope, or a clear monthly fee with stated deliverables.' },
  { q: 'What is not included?', a: 'Ad spend, third-party subscriptions (CRM, plugins, scheduling tools), hosting and domain fees, store fees and large content productions are listed separately as included or excluded.' },
  { q: 'How do payments work?', a: 'Projects are usually split into milestone payments. Retainers are billed monthly in advance, with a minimum term stated in the proposal.' },
];

export default function PricingPage() {
  return (
    <>
      <PageHero crumbs={[{ name: 'Pricing & packages', path: '/pricing-or-packages/' }]} eyebrow="Pricing" title="Clear packages. No hidden extras." lead="Projects are priced by scope; ongoing services run on monthly retainers. Ad spend and third-party costs are always shown separately." />
      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {packages.map((p) => (
              <div key={p.name} className={`card price-card${p.featured ? ' featured' : ''}`}>
                <span className="tag" style={{ alignSelf: 'start' }}>{p.model}</span>
                <h2 style={{ fontSize: '1.6rem', margin: 0 }}>{p.name}</h2>
                <div><span className="muted" style={{ fontSize: '0.9rem' }}>Starting from</span><div className="from">{p.from}</div></div>
                <ul className="check-list">{p.items.map((i) => <li key={i}><Icon name="check" size={18} />{i}</li>)}</ul>
                <div className="btn-row" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                  <Link href="/contact/" className="btn btn-primary btn-sm" data-cta={`pricing-${p.name}`}>Get a quote</Link>
                  <Link href={p.service} className="btn btn-ghost btn-sm">Details</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-alt">
        <div className="container">
          <div className="section-head"><h2>Ongoing retainers</h2></div>
          <div className="grid grid-3">{care.map((c) => <div key={c.name} className="card"><h3>{c.name}</h3><p className="muted">{c.text}</p></div>)}</div>
        </div>
      </section>
      <section className="section">
        <div className="container narrow"><h2>Pricing FAQs</h2><Faq items={faqs} withSchema /></div>
      </section>
      <CtaBand title="Want a fixed quote?" text="Tell us what you need and we’ll send a written scope with clear inclusions and exclusions." cta="Request a proposal" />
    </>
  );
}
