import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { EnquiryForm } from '@/components/EnquiryForm';
import { Faq } from '@/components/Faq';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { ServiceCard } from '@/components/ServiceCard';
import { CaseStudyCard } from '@/components/CaseStudyCard';
import { SocialCalendarDemo } from '@/components/SocialCalendarDemo';
import { services, serviceBySlug } from '@/lib/services';
import { getCaseStudies } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const dynamicParams = false;
export const revalidate = 60;

export function generateStaticParams() {
  return services.map((s) => ({ service: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const s = serviceBySlug((await params).service);
  if (!s) return {};
  return pageMetadata({ title: s.seoTitle, description: s.metaDescription, path: `/${s.slug}/` });
}

const platforms = [
  { name: 'Instagram & Facebook', text: 'Visual storytelling, reels, community engagement, local awareness and paid campaigns.' },
  { name: 'LinkedIn', text: 'B2B thought leadership, employer brand, founder visibility and lead generation.' },
  { name: 'YouTube', text: 'Explainers, demonstrations, education, testimonials and Shorts.' },
  { name: 'Google Business Profile', text: 'Local discovery, business information, reviews and updates where eligible.' },
];

export default async function ServicePage({ params }: { params: Promise<{ service: string }> }) {
  const service = serviceBySlug((await params).service);
  if (!service) notFound();
  const work = (await getCaseStudies()).filter((c) => c.categories.some((cat) => service.workCategories.includes(cat))).slice(0, 3);
  const related = service.related.map((r) => serviceBySlug(r)!).filter(Boolean);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.name,
          description: service.metaDescription,
          provider: { '@type': 'Organization', name: site.name, url: site.url },
          url: `${site.url}/${service.slug}/`,
        }}
      />

      {/* 1. Outcome-led hero with one primary CTA */}
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Services', path: '/services/' }, { name: service.name, path: `/${service.slug}/` }]} />
          <div className="split wide-left" style={{ alignItems: 'end' }}>
            <div>
              <p className="eyebrow">{service.name}</p>
              <h1 className="reveal">{service.headline}</h1>
              <p className="lead">{service.intro}</p>
              <Link href="#enquire" className="btn btn-primary" data-cta={`service-hero-${service.slug}`}>
                Request a tailored proposal <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="card" style={{ background: 'var(--ink)', color: '#dfe6ef', borderColor: 'var(--ink)' }}>
              <span className="icon-badge" style={{ background: 'rgba(200,240,74,0.12)', color: 'var(--lime)' }}><Icon name={service.icon} /></span>
              <p style={{ fontWeight: 600, color: '#fff' }}>Problems we solve</p>
              <ul className="check-list">
                {service.problems.map((p) => <li key={p}><Icon name="check" size={18} style={{ color: 'var(--lime)' }} />{p}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Who it's for */}
      <section className="section" aria-labelledby="for-h">
        <div className="container split">
          <div>
            <p className="eyebrow">Who this is for</p>
            <h2 id="for-h">Is this right for you?</h2>
          </div>
          <ul className="check-list">
            {service.forWho.map((f) => <li key={f}><Icon name="check" size={20} />{f}</li>)}
          </ul>
        </div>
      </section>

      {/* 3. Scope and deliverables */}
      <section className="section section-alt" aria-labelledby="scope-h">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Scope & deliverables</p>
            <h2 id="scope-h">Exactly what&apos;s included, and what isn&apos;t.</h2>
          </div>
          <div className="grid grid-3">
            <div className="card">
              <h3>Included</h3>
              <ul className="check-list">{service.included.map((i) => <li key={i}><Icon name="check" size={18} />{i}</li>)}</ul>
            </div>
            <div className="card">
              <h3>Not included</h3>
              <ul className="check-list x-list">{service.excluded.map((i) => <li key={i}><Icon name="x" size={18} />{i}</li>)}</ul>
              {service.note && <p className="note" style={{ marginTop: '1.25rem' }}>{service.note}</p>}
            </div>
            <div className="card">
              <h3>You receive</h3>
              <ul className="check-list">{service.deliverables.map((i) => <li key={i}><Icon name="file" size={18} />{i}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* Social media: platform roles + content calendar demo */}
      {service.slug === 'social-media-management' && (
        <>
          <section className="section" aria-labelledby="platforms-h">
            <div className="container">
              <div className="section-head">
                <p className="eyebrow">Platforms</p>
                <h2 id="platforms-h">Each channel has a job.</h2>
                <p className="lead">We recommend channels by audience fit. Other networks such as Pinterest or X are offered only when your audience is there and the effort is justified.</p>
              </div>
              <div className="grid grid-4">
                {platforms.map((p) => <div key={p.name} className="card"><h3>{p.name}</h3><p className="muted">{p.text}</p></div>)}
              </div>
            </div>
          </section>
          <section className="section section-alt" aria-labelledby="demo-h">
            <div className="container">
              <div className="section-head">
                <p className="eyebrow">See how it works</p>
                <h2 id="demo-h">Plan, approve and publish in one calendar.</h2>
                <p className="lead">Click a post to preview it. Every approval is timestamped, and failed posts are flagged so nothing is missed.</p>
              </div>
              <SocialCalendarDemo />
            </div>
          </section>
        </>
      )}

      {/* 4. Process, phases and responsibilities */}
      <section className="section section-dark on-dark" aria-labelledby="process-h">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Process</p>
            <h2 id="process-h">How the work runs</h2>
          </div>
          <ol className="process">
            {service.process.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p className="muted">{p.text}</p>
                {p.duration && <span className="duration">{p.duration}</span>}
              </li>
            ))}
          </ol>
          <div className="card" style={{ marginTop: '2rem' }}>
            <h3>What we&apos;ll need from you</h3>
            <ul className="check-list">{service.responsibilities.map((r) => <li key={r}><Icon name="check" size={18} />{r}</li>)}</ul>
          </div>
        </div>
      </section>

      {/* 5. Relevant work */}
      {work.length > 0 && (
        <section className="section" aria-labelledby="work-h">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Relevant work</p>
              <h2 id="work-h">Projects like this</h2>
            </div>
            <div className="grid grid-3">{work.map((cs, i) => <CaseStudyCard key={cs.slug} cs={cs} index={i} />)}</div>
          </div>
        </section>
      )}

      {/* 6. FAQs, related services and short enquiry form */}
      <section className="section section-alt" aria-labelledby="faq-h">
        <div className="container split">
          <div>
            <p className="eyebrow">FAQs</p>
            <h2 id="faq-h">Questions we&apos;re often asked</h2>
            <Faq items={service.faqs} withSchema />
          </div>
          <div id="enquire" className="form-card" style={{ scrollMarginTop: 100 }}>
            <h2 style={{ fontSize: '1.6rem' }}>Request a tailored proposal</h2>
            <p className="muted">Tell us a little about your project. We&apos;ll reply within one business day.</p>
            <EnquiryForm leadType="proposal_request" defaultService={service.formValue} compact submitLabel="Request proposal" source={`service:${service.slug}`} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="related-h">
        <div className="container">
          <div className="section-head"><p className="eyebrow">Related services</p><h2 id="related-h">Often combined with</h2></div>
          <div className="grid grid-3">{related.map((r) => <ServiceCard key={r.slug} service={r} />)}</div>
        </div>
      </section>
    </>
  );
}
