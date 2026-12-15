import Link from 'next/link';
import { HeroVisual } from '@/components/HeroVisual';
import { ServiceCard } from '@/components/ServiceCard';
import { CaseStudyCard } from '@/components/CaseStudyCard';
import { Icon } from '@/components/Icon';
import { EnquiryForm } from '@/components/EnquiryForm';
import { services } from '@/lib/services';
import { getCaseStudies, getContentList } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Websites, apps, marketing & social media under one roof',
  description: site.description,
  path: '/',
});
export const revalidate = 60;

const why = [
  { icon: 'users', title: 'One connected team', text: 'Designers, developers and marketers who plan together, so your website, app and campaigns actually work as one system.' },
  { icon: 'target', title: 'Strategy before execution', text: 'We agree goals, audiences and success measures before anything is designed or launched.' },
  { icon: 'pen', title: 'Custom, not templated', text: 'Solutions shaped around your business by default, using proven platforms where they genuinely save you money.' },
  { icon: 'file', title: 'Clear scope and milestones', text: 'Written inclusions, exclusions, phases and responsibilities. No surprises on scope or cost.' },
  { icon: 'chart', title: 'Measurable reporting', text: 'Tracking set up properly, and monthly reports that show what was done and what it produced.' },
  { icon: 'shield', title: 'Support after launch', text: 'Care plans, maintenance and optimisation, so your investment keeps performing.' },
] as const;

const steps = [
  { title: 'Discover', text: 'Goals, audience, competitors and what success looks like.' },
  { title: 'Plan', text: 'Sitemap, journeys, channel plan and a written scope.' },
  { title: 'Design', text: 'A design system and key screens you approve.' },
  { title: 'Build', text: 'Development, integrations, content and tracking.' },
  { title: 'Launch', text: 'QA, performance, accessibility and go-live.' },
  { title: 'Optimise', text: 'Reporting, experiments and continuous improvement.' },
];

const capabilities = ['Web design & development', 'Android & iOS apps', 'SEO & local SEO', 'Google & Meta Ads', 'Social media management', 'CRM & automation', 'GA4 & conversion tracking'];

export default async function HomePage() {
  const [caseStudies, testimonials] = await Promise.all([getCaseStudies(), getContentList('testimonial')]);
  const featured = caseStudies.filter((c) => c.featured).slice(0, 6);
  const show = featured.length ? featured : caseStudies.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="reveal">
            <p className="eyebrow">Digital growth & technology partner</p>
            <h1>Everything your business needs to <em>grow online.</em></h1>
            <p className="lead">
              We design and build powerful websites and apps, create marketing strategies that attract the right audience, and manage your digital presence across platforms, all under one roof.
            </p>
            <div className="btn-row">
              <Link href="/contact/" className="btn btn-primary" data-cta="hero-primary">Book a Free Discovery Call <Icon name="arrow" size={18} /></Link>
              <Link href="/work/" className="btn btn-ghost" data-cta="hero-secondary">Explore Our Work</Link>
            </div>
            <ul className="hero-points">
              <li><Icon name="check" size={18} style={{ color: 'var(--accent)' }} /> Clear scope & milestones</li>
              <li><Icon name="check" size={18} style={{ color: 'var(--accent)' }} /> You own your accounts & data</li>
              <li><Icon name="check" size={18} style={{ color: 'var(--accent)' }} /> Transparent monthly reporting</li>
            </ul>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* Honest proof strip: capabilities until verified logos/reviews are available */}
      <section className="strip" aria-label="Capabilities">
        <div className="container strip-inner">
          <span className="strip-label">Capabilities</span>
          <ul className="strip-items">
            {capabilities.map((c) => <li key={c}><Icon name="check" size={16} style={{ color: 'var(--accent)' }} />{c}</li>)}
          </ul>
        </div>
      </section>

      {/* Services */}
      <section className="section" aria-labelledby="services-h">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">What we do</p>
            <h2 id="services-h">Build it. Launch it. Market it. Manage it. Grow it.</h2>
            <p className="lead">One accountable digital partner from first idea to measurable business outcomes.</p>
          </div>
          <div className="grid grid-4">
            {services.slice(0, 4).map((s) => <ServiceCard key={s.slug} service={s} />)}
          </div>
          <p style={{ marginTop: '1.75rem' }}>
            <Link href="/services/" className="text-link">Also: SEO, paid advertising, branding, automation and website care <Icon name="arrow" size={16} /></Link>
          </p>
        </div>
      </section>

      {/* Why choose us */}
      <section className="section section-dark on-dark" aria-labelledby="why-h">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Why work with us</p>
            <h2 id="why-h">Creative execution, engineering and marketing in one team.</h2>
          </div>
          <div className="grid grid-3">
            {why.map((w) => (
              <div key={w.title} className="card">
                <span className="icon-badge"><Icon name={w.icon} /></span>
                <h3>{w.title}</h3>
                <p className="muted">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Work */}
      <section className="section" aria-labelledby="work-h">
        <div className="container">
          <div className="section-head" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end', gap: '1rem', maxWidth: 'none' }}>
            <div style={{ maxWidth: 680 }}>
              <p className="eyebrow">Selected work</p>
              <h2 id="work-h">Real projects, described accurately.</h2>
              <p className="lead">Each project shows the problem, what we delivered and the timeframe. We publish results only when they are verified and approved.</p>
            </div>
            <Link href="/work/" className="btn btn-ghost">View all work</Link>
          </div>
          <div className="grid grid-3">
            {show.map((cs, i) => <CaseStudyCard key={cs.slug} cs={cs} index={i} />)}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section section-alt" aria-labelledby="process-h">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">How we work</p>
            <h2 id="process-h">A clear process from first call to ongoing growth.</h2>
          </div>
          <ol className="process">
            {steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p className="muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <p style={{ marginTop: '1.75rem' }}><Link href="/process/" className="text-link">See the full process and timelines <Icon name="arrow" size={16} /></Link></p>
        </div>
      </section>

      {/* Testimonials: only rendered when approved testimonials exist in the CMS */}
      {testimonials.length > 0 && (
        <section className="section" aria-labelledby="testimonials-h">
          <div className="container">
            <div className="section-head"><p className="eyebrow">Client words</p><h2 id="testimonials-h">What clients say</h2></div>
            <div className="grid grid-3">
              {testimonials.slice(0, 3).map((t) => (
                <figure key={t.slug} className="card" style={{ margin: 0 }}>
                  <blockquote style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>“{t.body}”</blockquote>
                  <figcaption className="muted" style={{ marginTop: '1rem' }}>{t.title}{t.meta?.role ? `, ${String(t.meta.role)}` : ''}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA + short form */}
      <section className="section" aria-labelledby="final-cta-h">
        <div className="container split">
          <div>
            <p className="eyebrow">Start a conversation</p>
            <h2 id="final-cta-h">Tell us what you want to achieve. We&apos;ll map the next steps.</h2>
            <p className="lead">Share a few details and we&apos;ll reply within one business day. Prefer to talk? Book a free 30-minute discovery call.</p>
            <ul className="check-list" style={{ marginTop: '1.5rem' }}>
              <li><Icon name="check" size={18} /> A senior person reads every enquiry</li>
              <li><Icon name="check" size={18} /> Honest advice, even if it means a smaller project</li>
              <li><Icon name="check" size={18} /> A written scope before any commitment</li>
            </ul>
          </div>
          <div className="form-card">
            <EnquiryForm compact submitLabel="Get my next steps" source="homepage" />
          </div>
        </div>
      </section>
    </>
  );
}
