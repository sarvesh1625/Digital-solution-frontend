import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import { Icon } from '@/components/Icon';
import { getContentList } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'About us',
  description: 'A full-service digital growth and technology partner combining creative execution with engineering, marketing strategy and ongoing optimisation.',
  path: '/about/',
});
export const revalidate = 60;

const principles = [
  { title: 'Proof over promises', text: 'We never guarantee #1 rankings, revenue or viral growth. We commit to clear process, reliable delivery and measurable improvement.' },
  { title: 'You own what you pay for', text: 'Domains, ad accounts, analytics and data stay in your name. Ownership and handover are written into every proposal.' },
  { title: 'Plain-language reporting', text: 'Every report shows what we did, what it produced, the source of each number and what we will do next.' },
  { title: 'Privacy and security by default', text: 'We collect only what we need, restrict access by role, and protect admin systems with multi-factor authentication.' },
];

export default async function AboutPage() {
  const team = await getContentList('team');
  return (
    <>
      <PageHero crumbs={[{ name: 'About', path: '/about/' }]} eyebrow="About" title="One accountable digital partner." lead={`${site.name} brings design, engineering and marketing together for startups, local businesses, professional services, retail, hospitality and growing companies.`} />
      <section className="section">
        <div className="container split">
          <div>
            <h2>Why we exist</h2>
            <p className="lead">Most businesses juggle a web developer, an ads freelancer, a social media person and a separate designer, none of whom see the whole picture. We built one team that does.</p>
          </div>
          <div>
            <p>We work from strategy to execution: understanding your customers and goals, then designing, building, marketing and managing the digital pieces that move those goals forward.</p>
            <p>Our team combines UX and visual design, web and mobile engineering, SEO, paid media, social content and marketing automation, so you get joined-up work and a single point of accountability.</p>
          </div>
        </div>
      </section>
      <section className="section section-alt">
        <div className="container">
          <div className="section-head"><p className="eyebrow">How we operate</p><h2>Principles you can hold us to</h2></div>
          <div className="grid grid-2">
            {principles.map((p) => (
              <div key={p.title} className="card">
                <span className="icon-badge"><Icon name="shield" /></span>
                <h3>{p.title}</h3>
                <p className="muted">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-head"><p className="eyebrow">Team</p><h2>The people you’ll work with</h2></div>
          {team.length ? (
            <div className="grid grid-4">
              {team.map((m) => (
                <div key={m.slug} className="card">
                  <div className="icon-badge" style={{ borderRadius: '50%', width: 64, height: 64, fontWeight: 700 }} aria-hidden="true">{m.title.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
                  <h3>{m.title}</h3>
                  <p className="muted" style={{ margin: 0 }}>{String(m.meta?.role ?? '')}</p>
                  {m.excerpt && <p style={{ marginTop: '0.75rem', fontSize: '0.95rem' }}>{m.excerpt}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="card">
              <p style={{ margin: 0 }}>Team profiles are being finalised. On your discovery call you&apos;ll meet the senior people who would lead your project.</p>
            </div>
          )}
        </div>
      </section>
      <section className="section section-alt">
        <div className="container split">
          <div><h2>Where we work</h2><p className="lead">{site.address}</p></div>
          <div>
            <p><strong>Hours:</strong> {site.hours}</p>
            <p><strong>Email:</strong> {site.email}</p>
            <p><strong>Phone:</strong> {site.phone}</p>
            <p className="muted">We work with clients across India and internationally, remotely and in person.</p>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
