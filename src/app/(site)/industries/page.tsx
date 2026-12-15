import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import { Icon } from '@/components/Icon';
import { industries } from '@/lib/industries';
import { serviceBySlug } from '@/lib/services';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Industries we work with',
  description: 'Digital solutions for startups, small and medium businesses, retail, restaurants and hospitality, professional services, healthcare and growing companies.',
  path: '/industries/',
});

export default function IndustriesPage() {
  return (
    <>
      <PageHero crumbs={[{ name: 'Industries', path: '/industries/' }]} eyebrow="Industries" title="Built around how your customers decide." lead="Different businesses win online in different ways. Here is what we typically focus on for each." />
      <section className="section">
        <div className="container" style={{ display: 'grid', gap: '1.25rem' }}>
          {industries.map((ind) => (
            <article key={ind.slug} id={ind.slug} className="card" style={{ scrollMarginTop: 100 }}>
              <div className="split">
                <div>
                  <h2 style={{ fontSize: '1.8rem' }}>{ind.name}</h2>
                  <p className="lead" style={{ fontSize: '1.1rem' }}>{ind.text}</p>
                  <div className="tags" style={{ marginTop: '1rem' }}>
                    {ind.services.map((s) => {
                      const svc = serviceBySlug(s)!;
                      return <Link key={s} href={`/${s}/`} className="tag" style={{ textDecoration: 'none' }}>{svc.name}</Link>;
                    })}
                  </div>
                </div>
                <div>
                  <h3>What we usually deliver</h3>
                  <ul className="check-list">{ind.needs.map((n) => <li key={n}><Icon name="check" size={18} />{n}</li>)}</ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <CtaBand title="Don’t see your industry?" text="We work with most businesses that sell services or products online. Tell us about yours." />
    </>
  );
}
