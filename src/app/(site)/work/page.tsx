import { PageHero } from '@/components/PageHero';
import { WorkGallery } from '@/components/WorkGallery';
import { CtaBand } from '@/components/CtaBand';
import { getCaseStudies } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Work & case studies',
  description: 'Website, web app, mobile app, SEO, paid campaign, social media and branding projects. Each one shows the challenge, what we delivered and verified outcomes.',
  path: '/work/',
});
export const revalidate = 60;

export default async function WorkPage() {
  const items = await getCaseStudies();
  return (
    <>
      <PageHero crumbs={[{ name: 'Work', path: '/work/' }]} eyebrow="Work" title="Projects, described honestly." lead="Filter by service to find relevant examples. We only publish work with client permission and never invent results." />
      <section className="section">
        <div className="container">
          <WorkGallery items={items} />
        </div>
      </section>
      <CtaBand title="Have a similar project in mind?" text="Tell us what you’re planning and we’ll share the most relevant examples on a call." cta="Discuss your project" />
    </>
  );
}
