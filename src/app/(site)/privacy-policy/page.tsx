import Link from 'next/link';
import { LegalPage } from '@/components/LegalPage';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata = pageMetadata({ title: 'Privacy policy', description: `How ${site.name} collects, uses, stores and protects personal information.`, path: '/privacy-policy/' });

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" path="/privacy-policy/" updated="15 December 2026">
      <p>{site.name} (&quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains what personal information we collect through this website, why, and the choices you have.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Enquiries and call requests:</strong> your name, email and/or phone, the service you&apos;re interested in and your message. Optionally: company, website, budget range, timeline and preferred contact method.</li>
        <li><strong>Attribution data:</strong> the page you first landed on, the referring website and campaign (UTM) parameters, so we know which marketing helps people find us.</li>
        <li><strong>Consent records:</strong> the consent wording you agreed to and the time you agreed.</li>
        <li><strong>Newsletter:</strong> your email address and consent time.</li>
        <li><strong>Analytics:</strong> only if you accept analytics cookies, usage data via Google Analytics 4 with IP anonymisation.</li>
        <li><strong>Security logs:</strong> a one-way hash of your IP address, used to prevent spam and abuse. We do not store your raw IP address with your enquiry.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To respond to your enquiry, prepare proposals, deliver services you engage us for, improve our website and, only where you opted in, send occasional marketing emails.</p>
      <h2>Who can access it</h2>
      <p>Access is limited by role to the people who need it (for example, sales staff for enquiries). Admin accounts are protected by strong passwords and multi-factor authentication, and access is logged.</p>
      <h2>Service providers</h2>
      <p>We use carefully selected vendors for hosting, email delivery, analytics and CRM. [List vendors here.] They process data only on our instructions.</p>
      <h2>Retention</h2>
      <p>We keep enquiries while we are in discussion and for up to two years afterwards for unsuccessful enquiries, after which they are anonymised. Client records are kept as required for contracts, tax and legal obligations.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your personal information, or withdraw consent at any time, by emailing {site.email}. Unsubscribe links are included in every marketing email.</p>
      <h2>Cookies</h2>
      <p>See our <Link href="/cookie-policy/">cookie policy</Link>.</p>
      <h2>Contact</h2>
      <p>{site.name}, {site.address}. Email: {site.email}.</p>
    </LegalPage>
  );
}
