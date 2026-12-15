import Link from 'next/link';
import type { CaseStudy } from '@/lib/types';
import { CaseThumb } from './CaseThumb';
import { Icon } from './Icon';

export function CaseStudyCard({ cs, index = 0, headingLevel = 3 }: { cs: CaseStudy; index?: number; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <article className="card work-card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="thumb"><CaseThumb title={cs.client || cs.title} seed={index} /></div>
      <div className="tags">{cs.categories.map((c) => <span key={c} className="tag">{c}</span>)}</div>
      <H style={{ marginTop: '0.9rem' }}>
        <Link href={`/case-studies/${cs.slug}/`} style={{ textDecoration: 'none' }}>{cs.client || cs.title}</Link>
      </H>
      <dl className="work-meta">
        <div><dt>Industry: </dt><dd>{cs.industry}</dd></div>
        <div><dt>Challenge: </dt><dd>{cs.challenge}</dd></div>
        <div><dt>Delivered: </dt><dd>{cs.services.join(', ')}</dd></div>
      </dl>
      <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Link href={`/case-studies/${cs.slug}/`} className="text-link" aria-label={`Read the ${cs.client || cs.title} case study`}>
          Read case study <Icon name="arrow" size={16} />
        </Link>
        <Link href={`/contact/?type=similar_project&project=${encodeURIComponent(cs.client || cs.title)}`} className="text-link" data-cta="similar-project">
          Discuss a similar project
        </Link>
      </div>
    </article>
  );
}
