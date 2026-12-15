import { LegalPage } from '@/components/LegalPage';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata = pageMetadata({ title: 'Terms of use', description: `Terms for using the ${site.name} website.`, path: '/terms/' });

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" path="/terms/" updated="15 December 2026">
      <p>These terms govern your use of this website. Services we provide to clients are governed by a separate written proposal and agreement.</p>
      <h2>Website content</h2>
      <p>Content on this site is for general information. It is not professional advice for your specific situation. We work to keep it accurate but cannot guarantee it is complete or current.</p>
      <h2>No guaranteed outcomes</h2>
      <p>We do not guarantee search rankings, revenue, follower growth or other outcomes that depend on third parties such as search engines, ad platforms and social networks. Proposals describe the work we will do and how results will be measured.</p>
      <h2>Case studies and results</h2>
      <p>Case studies are published with client permission. Any metric we publish states its source, measurement period and whether it was measured by us or provided by the client.</p>
      <h2>Intellectual property</h2>
      <p>The design, text and graphics of this website belong to {site.name} unless stated otherwise. Ownership of client deliverables is defined in each client agreement.</p>
      <h2>Third-party links</h2>
      <p>Links to other websites are provided for convenience; we are not responsible for their content.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, we are not liable for losses arising from use of this website.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. [Confirm jurisdiction with counsel.]</p>
      <h2>Contact</h2>
      <p>{site.email} · {site.address}</p>
    </LegalPage>
  );
}
