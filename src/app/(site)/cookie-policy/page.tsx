import { LegalPage } from '@/components/LegalPage';
import { CookieSettingsButton } from '@/components/SiteScripts';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata = pageMetadata({ title: 'Cookie policy', description: `Which cookies ${site.name} uses and how to change your choice.`, path: '/cookie-policy/' });

export default function CookiePage() {
  return (
    <LegalPage title="Cookie policy" path="/cookie-policy/" updated="15 December 2026">
      <p>Cookies and similar storage help this website work and, with your permission, help us understand how it is used.</p>
      <h2>Essential</h2>
      <ul>
        <li><strong>Consent choice</strong> (local storage): remembers whether you accepted analytics.</li>
        <li><strong>Attribution</strong> (session storage): remembers the page you landed on and campaign parameters until you close the tab, so an enquiry can record its source.</li>
      </ul>
      <h2>Analytics (optional)</h2>
      <p>If you accept, Google Analytics 4 sets cookies (such as <code>_ga</code>) to measure visits and conversions, with IP anonymisation. These load only after you accept.</p>
      <h2>Advertising pixels (optional)</h2>
      <p>If we run ad campaigns, Google Ads or Meta pixels may be added and will follow the same consent choice.</p>
      <h2>Change your choice</h2>
      <p><CookieSettingsButton /> to reopen the cookie banner at any time.</p>
    </LegalPage>
  );
}
