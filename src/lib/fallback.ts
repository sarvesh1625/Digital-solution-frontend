// Bundled copy of the seeded CMS content. Used only when the API cannot be reached,
// so the marketing site still builds and renders. The CMS (backend) is the source of truth.
import type { CaseStudy, ContentItem } from './types';

const rawCaseStudies = [
  {
    slug: 'better-websites',
    title: 'Better Websites: responsive website and CMS design capability',
    client: 'Better Websites',
    industry: 'Professional services',
    categories: ['Websites', 'Branding'],
    services: ['UX/UI design', 'Responsive development', 'CMS setup'],
    summary: 'A responsive, CMS-driven website system that lets small businesses update their own content without breaking the design.',
    challenge: 'Small business clients needed websites that looked custom, worked well on phones and could be edited by non-technical staff after launch.',
    objectives: 'Create a reusable design and development approach covering responsive layouts, editable content blocks and SEO foundations.',
    approach: 'We started from content and user journeys, defined a component library of flexible sections, and paired it with a CMS so editors can rearrange approved blocks. Every template was tested across mobile, tablet and desktop breakpoints.',
    deliverables: ['Sitemap and wireframes', 'Design system and page templates', 'Responsive front-end build', 'CMS configuration and editor training', 'Launch checklist'],
    timeframe: 'Ongoing capability',
    evidence: 'Live sites and design files available on request.',
    lessons: 'Giving editors constrained, well-designed blocks keeps sites consistent long after launch.',
  },
  {
    slug: 'suvidha-elder-care',
    title: 'Suvidha Elder Care: healthcare service platform',
    client: 'Suvidha Elder Care',
    industry: 'Healthcare',
    categories: ['Websites', 'Web Apps'],
    services: ['Product discovery', 'Web application development', 'Service enquiry flows'],
    summary: 'A service platform that helps families understand elder-care options and request support with confidence.',
    challenge: 'Families researching elder care are often anxious and short on time. The service needed to explain care options clearly and make it easy to ask for help.',
    objectives: 'Present services in plain language, build trust, and turn visits into qualified care enquiries the team could follow up quickly.',
    approach: 'We mapped the questions families ask before they enquire, structured service pages around them, and designed an enquiry journey that captures the right details without feeling clinical. Accessibility and readability were treated as core requirements.',
    deliverables: ['Information architecture', 'Accessible UI design', 'Web platform build', 'Enquiry and lead capture flow', 'Content structure for services'],
    timeframe: 'Design and development engagement',
    evidence: 'Platform walkthrough available on request.',
    lessons: 'In sensitive services, clarity and reassurance convert better than persuasion.',
  },
  {
    slug: 'menuvia',
    title: 'MenuVia: restaurant SaaS product',
    client: 'MenuVia',
    industry: 'Restaurants & hospitality',
    categories: ['Web Apps', 'Mobile Apps'],
    services: ['SaaS product design', 'Web app development', 'Admin dashboard'],
    summary: 'A restaurant software product for managing digital menus and the ordering journey, with an admin panel for restaurant staff.',
    challenge: 'Restaurants wanted a simple way to keep digital menus current and give guests a smooth ordering experience without expensive custom builds.',
    objectives: 'Design and build a multi-tenant product with a guest-facing menu experience and an easy admin for restaurant teams.',
    approach: 'We designed the guest journey mobile-first, built a structured menu data model, and created an admin dashboard so staff can update items, prices and availability in seconds.',
    deliverables: ['Product discovery and user flows', 'Guest-facing menu UI', 'Restaurant admin dashboard', 'Backend API', 'QA and release support'],
    timeframe: 'Product build',
    evidence: 'Product demo available on request.',
    lessons: 'Fast, reliable admin tools are what keep a restaurant product in daily use.',
  },
];

const rawInsights = [
  {
    slug: 'website-launch-checklist',
    title: 'The website launch checklist we use on every project',
    excerpt: 'Twenty checks that catch the problems most launches miss, from broken forms to missing analytics.',
    meta: { category: 'Websites', readMinutes: 6, leadMagnet: true },
    body: `Launching a website is not the finish line. It is the moment real visitors start to test everything you built. These are the checks we run before any site goes live.

## Content and links
- Every page in the agreed sitemap is live, and no placeholder text remains.
- Navigation, footer and in-content links all resolve. No 404s.
- Contact details are correct everywhere they appear.

## Forms and lead capture
- Each form validates input, shows clear errors and confirms success.
- Submissions are stored, the right person is notified and the prospect gets a confirmation.
- Consent wording is shown and recorded with a timestamp.

## Measurement
- Analytics is installed once (not twice) and records page views.
- Key events fire: form submissions, call clicks, WhatsApp clicks, bookings.
- Search Console is verified and the XML sitemap is submitted.

## Search foundations
- Each page has a unique title and meta description and one clear H1.
- Canonical tags are set; admin and thank-you pages are noindex.
- Old URLs redirect to their new equivalents with 301s.

## Quality
- Pages tested on a real phone, a tablet and a desktop.
- Keyboard navigation works and focus is always visible.
- Largest Contentful Paint is under 2.5 seconds on mobile for key pages.

## Ownership
- The client has admin access to the domain, hosting, CMS and analytics.
- Backups run automatically and a restore has been tested.

Want the printable version? Download it from this page and we will email you a copy.`,
  },
  {
    slug: 'how-to-brief-an-agency',
    title: 'How to brief a digital agency (and get a proposal you can compare)',
    excerpt: 'A good brief saves weeks. Here is what to include so proposals are scoped on the same basis.',
    meta: { category: 'Strategy', readMinutes: 5 },
    body: `Most mismatched proposals come from vague briefs. If three agencies each guess what you mean, you will get three proposals you cannot compare.

## Start with the business outcome
Describe what should change: more qualified enquiries, online orders, fewer support calls. Then share how you measure it today.

## Describe your audience
Who are your best customers, what do they search for and what makes them hesitate?

## List what exists
Current website, brand assets, analytics access, ad accounts and social profiles. Note what is working.

## Be clear about scope and constraints
Must-have features, nice-to-haves, integrations, deadlines and an honest budget range. A range lets agencies suggest the right level of solution instead of guessing.

## Ask how they will report
Ask what you will receive each month and how results will be measured. Be wary of anyone who guarantees rankings or viral growth.`,
  },
  {
    slug: 'agency-fee-vs-ad-spend',
    title: 'Agency fees vs. ad spend: what you are really paying for',
    excerpt: 'Why good proposals separate management fees from media budget, and what to ask before you sign.',
    meta: { category: 'Marketing', readMinutes: 4 },
    body: `When you run paid campaigns there are two different costs: the agency's fee for strategy, setup, creative and optimisation, and the media budget paid to platforms like Google or Meta.

## Why they should be separate
Bundling them hides how much actually reaches your audience. A transparent proposal shows each line, and you should own the ad accounts so spend is billed to you directly.

## What the fee should cover
Research, campaign structure, tracking setup, creative, ongoing optimisation and a clear monthly report that ties spend to leads or sales.

## Questions to ask
- Who owns the ad accounts and data?
- How is conversion tracking verified?
- What is the minimum sensible test budget for my market?
- How will we decide to scale, change or stop a campaign?`,
  },
];

export const fallbackCaseStudies: CaseStudy[] = rawCaseStudies.map((c, i) => ({
  ...c,
  metrics: [],
  clientQuote: null,
  quoteAuthor: null,
  permission: true,
  featured: i < 3,
  status: 'published',
}));

export const fallbackInsights: ContentItem[] = rawInsights.map((p) => ({ ...p, type: 'insight', status: 'published', publishedAt: '2026-12-15T00:00:00.000Z' }));
