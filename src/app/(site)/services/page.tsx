import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { ServiceCard } from '@/components/ServiceCard';
import { CtaBand } from '@/components/CtaBand';
import { Icon } from '@/components/Icon';
import { services, addOns } from '@/lib/services';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Services',
  description: 'Website development, mobile apps, digital marketing, SEO, social media management, paid advertising, branding, automation and website care.',
  path: '/services/',
});

const models = [
  { title: 'Projects', text: 'Websites, apps and branding are priced per project with a written scope, milestones and payment stages.' },
  { title: 'Monthly retainers', text: 'SEO, social media, ads management and maintenance run on monthly retainers with stated deliverables.' },
  { title: 'Campaigns & consulting', text: 'Launches, audits and advisory work are scoped separately.' },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ name: 'Services', path: '/services/' }]}
        eyebrow="Services"
        title="Everything you need to build, market and grow online."
        lead="Pick a single service or combine them. Either way you get one accountable team, a clear scope and transparent reporting."
      />
      <section className="section">
        <div className="container">
          <div className="section-head"><h2>Core services</h2></div>
          <div className="grid grid-3">{services.map((s) => <ServiceCard key={s.slug} service={s} />)}</div>
        </div>
      </section>
      <section className="section section-alt">
        <div className="container">
          <div className="section-head"><p className="eyebrow">Add-on capabilities</p><h2>The pieces that make everything else work better</h2></div>
          <div className="grid grid-4">
            {addOns.map((a) => (
              <div key={a.title} className="card">
                <span className="icon-badge"><Icon name={a.icon} /></span>
                <h3>{a.title}</h3>
                <p className="muted">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-head"><p className="eyebrow">How we charge</p><h2>Simple, transparent commercial models</h2></div>
          <div className="grid grid-3">
            {models.map((m) => <div key={m.title} className="card"><h3>{m.title}</h3><p className="muted">{m.text}</p></div>)}
          </div>
          <p className="note" style={{ marginTop: '1.5rem' }}>Ad spend, third-party subscriptions, hosting and content production costs are always listed as included or excluded in your proposal.</p>
          <p style={{ marginTop: '1.5rem' }}><Link className="text-link" href="/pricing-or-packages/">See packages and starting prices <Icon name="arrow" size={16} /></Link></p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
