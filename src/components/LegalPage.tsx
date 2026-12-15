import { PageHero } from './PageHero';

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero crumbs={[{ name: title, path }]} title={title} lead={`Last updated: ${updated}`} />
      <section className="section-sm">
        <div className="container">
          <div className="alert alert-info" style={{ maxWidth: '72ch', marginBottom: '2rem' }}>
            Template text. Have qualified counsel review India-specific privacy (including the Digital Personal Data Protection Act, 2023), consumer, advertising and contract obligations before launch.
          </div>
          <div className="prose">{children}</div>
        </div>
      </section>
    </>
  );
}
