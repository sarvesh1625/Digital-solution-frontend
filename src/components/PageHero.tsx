import { Breadcrumbs } from './Breadcrumbs';

export function PageHero({ eyebrow, title, lead, crumbs, children }: { eyebrow?: string; title: React.ReactNode; lead?: React.ReactNode; crumbs: { name: string; path: string }[]; children?: React.ReactNode }) {
  return (
    <section className="page-hero">
      <div className="container">
        <Breadcrumbs items={crumbs} />
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="reveal">{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
