import type { ServiceSlug } from './services';

export const industries: { slug: string; name: string; text: string; needs: string[]; services: ServiceSlug[] }[] = [
  {
    slug: 'startups',
    name: 'Startups & founders',
    text: 'You need to look credible, launch fast and learn quickly without wasting runway.',
    needs: ['MVP websites and SaaS marketing sites', 'Mobile apps and web platforms', 'Launch campaigns', 'Product positioning and messaging'],
    services: ['website-development', 'mobile-app-development', 'digital-marketing'],
  },
  {
    slug: 'small-medium-businesses',
    name: 'Small & medium businesses',
    text: 'You need a steady flow of enquiries from your area and a website that does the selling for you.',
    needs: ['Lead-focused business websites', 'Local SEO and Google Business Profile', 'Paid ads for lead generation', 'Social media management'],
    services: ['website-development', 'seo', 'paid-advertising', 'social-media-management'],
  },
  {
    slug: 'retail-restaurants-hospitality',
    name: 'Retail, restaurants & hospitality',
    text: 'Your customers decide quickly on their phones. Ordering, booking and browsing must be effortless.',
    needs: ['E-commerce and catalogues', 'Ordering and booking journeys', 'Local search visibility', 'Social campaigns and short-form video'],
    services: ['website-development', 'mobile-app-development', 'seo', 'social-media-management'],
  },
  {
    slug: 'professional-services',
    name: 'Professional services',
    text: 'Clients research carefully before they call. Your site must build trust and make the next step obvious.',
    needs: ['Lead-focused websites and landing pages', 'Reputation and review management', 'Content and thought leadership', 'CRM workflows and follow-up'],
    services: ['website-development', 'seo', 'branding', 'digital-marketing'],
  },
  {
    slug: 'healthcare-care-services',
    name: 'Healthcare & care services',
    text: 'Families and patients need clear information, reassurance and an easy way to ask for help.',
    needs: ['Accessible service websites', 'Enquiry and appointment flows', 'Local SEO', 'Privacy-conscious lead handling'],
    services: ['website-development', 'seo', 'branding'],
  },
  {
    slug: 'growing-companies',
    name: 'Growing companies',
    text: 'You have outgrown your first website and your tools. You need systems that scale with you.',
    needs: ['Redesigns and replatforming', 'Integrations and analytics', 'Automation and performance optimisation', 'Ongoing retainers'],
    services: ['website-development', 'branding', 'digital-marketing'],
  },
];
