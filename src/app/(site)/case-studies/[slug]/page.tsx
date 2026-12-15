import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CaseThumb } from '@/components/CaseThumb';
import { CtaBand } from '@/components/CtaBand';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { getCaseStudies, getCaseStudy } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getCaseStudies()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const cs = await getCaseStudy((await params).slug);
  if (!cs) return {};
  return pageMetadata({ title: cs.seoTitle || cs.title, description: cs.metaDescription || cs.summary || '', path: `/case-studies/${cs.slug}/`, type: 'article' });
}

function Block({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 60px) 1fr', gap: '1rem', padding: '2rem 0', borderTop: '1px solid var(--line)' }}>
      <span className="display" style={{ fontSize: '1.6rem', color: 'var(--accent)' }} aria-hidden="true">{n}</span>
      <div>
        <h2 style={{ fontSize: '1.6rem' }}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const cs = await getCaseStudy((await params).slug);
  if (!cs) notFound();
  const all = await getCaseStudies();
  const idx = Math.max(0, all.findIndex((c) => c.slug === cs.slug));

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: cs.title, about: cs.industry, author: { '@type': 'Organization', name: site.name }, datePublished: cs.publishedAt || undefined, dateModified: cs.updatedAt || undefined, mainEntityOfPage: `${site.url}/case-studies/${cs.slug}/` }} />
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Work', path: '/work/' }, { name: cs.client || cs.title, path: `/case-studies/${cs.slug}/` }]} />
          <div className="split wide-left" style={{ alignItems: 'center' }}>
            <div>
              <p className="eyebrow">Case study · {cs.industry}</p>
              <h1 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.4rem)' }}>{cs.title}</h1>
              <p className="lead">{cs.summary}</p>
              <dl className="work-meta" style={{ marginTop: '1.5rem' }}>
                <div><dt>Client: </dt><dd>{cs.client}</dd></div>
                <div><dt>Industry: </dt><dd>{cs.industry}</dd></div>
                <div><dt>Services: </dt><dd>{cs.services.join(', ')}</dd></div>
                {cs.timeframe && <div><dt>Timeframe: </dt><dd>{cs.timeframe}</dd></div>}
              </dl>
            </div>
            <div className="mock" style={{ aspectRatio: '16 / 10' }}><CaseThumb title={cs.client || cs.title} seed={idx} /></div>
          </div>
        </div>
      </section>

      <div className="container narrow" style={{ paddingBlock: '2rem 4rem' }}>
        <Block n="01" title="The challenge"><p>{cs.challenge}</p></Block>
        {cs.objectives && <Block n="02" title="Objectives"><p>{cs.objectives}</p></Block>}
        {cs.approach && <Block n="03" title="Our approach"><p>{cs.approach}</p></Block>}
        {cs.deliverables.length > 0 && (
          <Block n="04" title="What we delivered">
            <ul className="check-list">{cs.deliverables.map((d) => <li key={d}><Icon name="check" size={18} />{d}</li>)}</ul>
          </Block>
        )}
        <Block n="05" title="Results">
          {cs.metrics.length ? (
            <div className="grid grid-2">
              {cs.metrics.map((m) => (
                <div key={m.label} className="metric">
                  <div className="value">{m.value}</div>
                  <div className="label">{m.label}</div>
                  <div className="src">
                    Source: {m.source} · {m.period}
                    {m.baseline ? ` · Baseline: ${m.baseline}` : ''}
                    {m.clientProvided ? ' · Client-provided figure' : ' · Agency-measured'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">This is a design and development case study. We will publish measured outcomes here once they are verified with the client, including source, period and baseline.</p>
          )}
          {cs.evidence && <p className="muted" style={{ marginTop: '1rem' }}>{cs.evidence}</p>}
        </Block>
        {cs.clientQuote && (
          <Block n="06" title="In the client’s words">
            <blockquote style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>“{cs.clientQuote}”</blockquote>
            {cs.quoteAuthor && <p className="muted" style={{ marginTop: '0.75rem' }}>{cs.quoteAuthor}</p>}
          </Block>
        )}
        {cs.lessons && <Block n={cs.clientQuote ? '07' : '06'} title="Lessons & next opportunity"><p>{cs.lessons}</p></Block>}
        <p style={{ marginTop: '2rem' }}>
          <Link href={`/contact/?type=similar_project&project=${encodeURIComponent(cs.client || cs.title)}`} className="btn btn-primary" data-cta="case-study-similar">
            Discuss a similar project <Icon name="arrow" size={18} />
          </Link>
        </p>
      </div>
      <CtaBand />
    </>
  );
}
