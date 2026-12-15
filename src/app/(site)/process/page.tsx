import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import { Icon } from '@/components/Icon';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Our process',
  description: 'Discover, plan, design, build, launch and optimise: our delivery phases, typical timelines, what we need from you and how we hand over.',
  path: '/process/',
});

const phases = [
  { title: 'Discovery', time: '3–5 working days', text: 'Confirm brand, audience, offers, competitors, proof, content, domain and conversion goals.' },
  { title: 'Sitemap & wireframes', time: '4–6 days', text: 'Approve page hierarchy, user journeys, mobile layouts and form flow.' },
  { title: 'Visual design', time: '5–8 days', text: 'Design system, homepage, service templates, portfolio and responsive states.' },
  { title: 'Development', time: '10–20 days', text: 'Front end, CMS and admin, forms, CRM and email, analytics and integrations.' },
  { title: 'Content & SEO', time: '5–8 days, overlapping', text: 'Copy, metadata, redirects, images, case studies and structured data.' },
  { title: 'QA & launch', time: '3–5 days', text: 'Functional, responsive, accessibility, performance, security and analytics testing.' },
  { title: 'Optimisation', time: 'Ongoing', text: 'Monthly reporting, conversion experiments, content updates and technical maintenance.' },
];

const handover = ['Admin access to domain, hosting, CMS, analytics and ad accounts in your name', 'Documentation and recorded training for your team', 'A written support policy with response times', 'Backups configured and a restore tested before launch'];

export default function ProcessPage() {
  return (
    <>
      <PageHero crumbs={[{ name: 'Process', path: '/process/' }]} eyebrow="Process" title="Discover → Plan → Design → Build → Launch → Optimise" lead="A predictable process with clear approvals at every phase. A polished marketing website with CMS, lead capture and standard integrations typically takes about 5 to 8 weeks." />
      <section className="section">
        <div className="container">
          <ol className="process" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' }}>
            {phases.map((p) => (
              <li key={p.title}>
                <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.15rem', fontWeight: 600, letterSpacing: 0 }}>{p.title}</h2>
                <p className="muted">{p.text}</p>
                <span className="duration"><Icon name="clock" size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {p.time}</span>
              </li>
            ))}
          </ol>
          <p className="note" style={{ marginTop: '2rem' }}>Timelines are indicative. A custom client portal, multi-platform publishing or CRM product can extend the schedule materially. We confirm scope and dates before committing.</p>
        </div>
      </section>
      <section className="section section-alt">
        <div className="container split">
          <div><p className="eyebrow">Ownership & handover</p><h2>You leave with everything you need.</h2></div>
          <ul className="check-list">{handover.map((h) => <li key={h}><Icon name="check" size={20} />{h}</li>)}</ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
