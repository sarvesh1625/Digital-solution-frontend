import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import { Icon } from '@/components/Icon';
import { getInsights } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Insights',
  description: 'Practical guides on websites, apps, SEO, paid advertising and social media, written to answer real customer questions.',
  path: '/insights/',
});
export const revalidate = 60;

export default async function InsightsPage() {
  const posts = await getInsights();
  return (
    <>
      <PageHero crumbs={[{ name: 'Insights', path: '/insights/' }]} eyebrow="Insights" title="Practical advice, no fluff." lead="Guides and checklists we use with clients, written to help you make better decisions about your digital growth." />
      <section className="section">
        <div className="container grid grid-3">
          {posts.map((p) => (
            <Link key={p.slug} href={`/insights/${p.slug}/`} className="card card-link">
              <div className="tags">
                {typeof p.meta?.category === 'string' && <span className="tag">{p.meta.category}</span>}
                {Boolean(p.meta?.leadMagnet) && <span className="tag" style={{ background: 'var(--accent-soft)', color: 'var(--accent-ink)' }}>Free checklist</span>}
              </div>
              <h2 style={{ fontSize: '1.45rem', marginTop: '1rem' }}>{p.title}</h2>
              <p className="muted">{p.excerpt}</p>
              <span className="arrow">
                {typeof p.meta?.readMinutes === 'number' ? `${p.meta.readMinutes} min read` : 'Read'} <Icon name="arrow" size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
