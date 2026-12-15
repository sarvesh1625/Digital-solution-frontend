import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FloatingContact } from '@/components/FloatingContact';
import { SiteScripts } from '@/components/SiteScripts';
import { JsonLd } from '@/components/JsonLd';
import { organizationJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <div className="announce">
        Planning your next digital move? <Link href="/contact/" data-cta="announcement">Book a free discovery call</Link>
      </div>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <FloatingContact />
      <SiteScripts gaId={site.gaId} />
      <JsonLd data={organizationJsonLd()} />
    </>
  );
}
