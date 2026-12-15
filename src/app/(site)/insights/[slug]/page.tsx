import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CtaBand } from '@/components/CtaBand';
import { EnquiryForm } from '@/components/EnquiryForm';
import { JsonLd } from '@/components/JsonLd';
import { Markdown } from '@/components/Markdown';
import { getInsight, getInsights } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getInsights()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getInsight((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.seoTitle || p.title, description: p.metaDescription || p.excerpt || '', path: `/insights/${p.slug}/`, type: 'article' });
}

export default async function InsightPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getInsight((await params).slug);
  if (!post) notFound();
  const date = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : null;

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.excerpt, datePublished: post.publishedAt, dateModified: post.updatedAt || post.publishedAt, author: { '@type': 'Organization', name: site.name }, publisher: { '@type': 'Organization', name: site.name }, mainEntityOfPage: `${site.url}/insights/${post.slug}/` }} />
      <article>
        <header className="page-hero">
          <div className="container narrow">
            <Breadcrumbs items={[{ name: 'Insights', path: '/insights/' }, { name: post.title, path: `/insights/${post.slug}/` }]} />
            {typeof post.meta?.category === 'string' && <p className="eyebrow">{post.meta.category}</p>}
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', maxWidth: 'none' }}>{post.title}</h1>
            <p className="lead">{post.excerpt}</p>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              {date && <time dateTime={post.publishedAt!}>{date}</time>}
              {typeof post.meta?.readMinutes === 'number' && <> · {post.meta.readMinutes} min read</>}
            </p>
          </div>
        </header>
        <div className="container narrow section-sm">
          <Markdown source={post.body || ''} />
        </div>
      </article>
      {Boolean(post.meta?.leadMagnet) && (
        <section className="section-sm">
          <div className="container narrow">
            <div className="form-card">
              <h2 style={{ fontSize: '1.6rem' }}>Get the printable checklist</h2>
              <p className="muted">We&apos;ll email you a copy. Contact details are optional beyond your email, and you choose whether to hear from us again.</p>
              <EnquiryForm leadType="checklist_download" defaultService="Website development" compact submitLabel="Email me the checklist" defaultMessage={`Checklist request: ${post.title}`} source={`insight:${post.slug}`} />
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
