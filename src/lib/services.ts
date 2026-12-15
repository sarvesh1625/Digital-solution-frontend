export type ServiceSlug =
  | 'website-development'
  | 'mobile-app-development'
  | 'digital-marketing'
  | 'seo'
  | 'social-media-management'
  | 'paid-advertising'
  | 'branding';

export interface Service {
  slug: ServiceSlug;
  name: string;
  formValue: string; // matches the backend's service list
  icon: IconName;
  cardTitle: string;
  cardText: string;
  headline: string;
  intro: string;
  forWho: string[];
  problems: string[];
  included: string[];
  excluded: string[];
  process: { title: string; text: string; duration?: string }[];
  responsibilities: string[];
  deliverables: string[];
  workCategories: string[];
  faqs: { q: string; a: string }[];
  related: ServiceSlug[];
  seoTitle: string;
  metaDescription: string;
  note?: string;
}

export type IconName = 'browser' | 'phone' | 'chart' | 'search' | 'chat' | 'target' | 'pen' | 'bolt' | 'shield' | 'gauge';

export const services: Service[] = [
  {
    slug: 'website-development',
    name: 'Website development',
    formValue: 'Website development',
    icon: 'browser',
    cardTitle: 'Websites that turn visitors into customers',
    cardText: 'Design, development, e-commerce and ongoing care.',
    headline: 'A website built around your business goals.',
    intro:
      'From discovery to launch and beyond, we plan, design and build fast, accessible websites that explain what you do clearly and make it easy for the right people to get in touch or buy.',
    forWho: [
      'Businesses whose current site looks dated, loads slowly or does not generate enquiries',
      'Startups that need a credible launch site or product marketing site',
      'Retailers moving to, or rebuilding, an online store',
      'Teams that want to edit content themselves without breaking the design',
    ],
    problems: ['Visitors leave without contacting you', 'The site is hard to update', 'Poor mobile experience and slow pages', 'No reliable data on what is working'],
    included: [
      'Discovery workshop, sitemap and user journeys',
      'UX wireframes and UI design for key templates',
      'Responsive development for mobile, tablet and desktop',
      'CMS or e-commerce setup with editor training',
      'Integrations: forms, CRM, booking, payments, analytics',
      'SEO foundations: metadata, schema, sitemap, redirects',
      'QA, accessibility checks and launch support',
      'Optional care plan: updates, backups and monitoring',
    ],
    excluded: ['Domain, hosting and paid plugin or theme licences (billed at cost or by you)', 'Copywriting and photography unless scoped', 'Ongoing marketing, which is quoted separately'],
    process: [
      { title: 'Discover', text: 'Goals, audience, competitors, content and success metrics.', duration: '3–5 days' },
      { title: 'Plan', text: 'Sitemap, user journeys and wireframes for every template.', duration: '4–6 days' },
      { title: 'Design', text: 'Visual design system, homepage and key templates in all breakpoints.', duration: '5–8 days' },
      { title: 'Build', text: 'Front end, CMS, forms, integrations and analytics.', duration: '10–20 days' },
      { title: 'Launch', text: 'QA, performance and accessibility checks, redirects and go-live.', duration: '3–5 days' },
      { title: 'Optimise', text: 'Monitoring, reporting and conversion improvements.', duration: 'Ongoing' },
    ],
    responsibilities: ['Nominate one decision-maker for approvals', 'Provide brand assets, content and access to existing accounts', 'Review each phase within the agreed window'],
    deliverables: ['Design files', 'Source code with ownership terms stated in the proposal', 'CMS training session and guide', 'Deployment and launch checklist', 'Support plan'],
    workCategories: ['Websites', 'E-commerce', 'Web Apps'],
    faqs: [
      { q: 'How long does a website take?', a: 'A polished marketing website with CMS, lead capture and standard integrations typically takes 5 to 8 weeks from discovery to launch. Larger builds, portals and custom features take longer. We confirm a timeline once scope is agreed.' },
      { q: 'Will I own the website?', a: 'Ownership terms are written into every proposal. In most projects you own the design and the custom code once paid in full; third-party themes, plugins and platforms stay under their own licences.' },
      { q: 'Can I update the site myself?', a: 'Yes. We set up a CMS suited to your team and train your editors. Content blocks are designed so the site stays consistent as you edit.' },
      { q: 'Do you build online stores?', a: 'Yes. We build e-commerce on hosted platforms or custom stacks, depending on catalogue size, integrations and budget. Payments always use a provider’s secure, hosted flow.' },
    ],
    related: ['seo', 'branding', 'digital-marketing'],
    seoTitle: 'Website design & development',
    metaDescription: 'Fast, accessible, conversion-focused websites with CMS, e-commerce and integrations. Clear scope, milestones and support after launch.',
  },
  {
    slug: 'mobile-app-development',
    name: 'Mobile app development',
    formValue: 'Mobile app development',
    icon: 'phone',
    cardTitle: 'Apps that make your service easier to use',
    cardText: 'Android, iOS, cross-platform and backend.',
    headline: 'Turn your idea into an app people can use.',
    intro:
      'We take apps from idea to store listing: product discovery, user flows, a clickable prototype, the app itself, the backend and admin behind it, and support after release.',
    forWho: ['Founders validating a product or building an MVP', 'Businesses whose customers repeat the same task often (booking, ordering, tracking)', 'Teams replacing spreadsheets or manual processes with an internal app'],
    problems: ['An idea that has not been shaped into a buildable scope', 'An existing app that is unstable or hard to maintain', 'Customers asking for a better mobile experience'],
    included: [
      'Product discovery and feature prioritisation',
      'User flows and a clickable prototype',
      'Android, iOS or cross-platform app development',
      'Backend, API and admin panel',
      'Authentication, notifications and payments where applicable',
      'QA on real devices',
      'App Store and Google Play submission support',
      'Maintenance and OS-update support',
    ],
    excluded: ['Apple Developer and Google Play account fees (paid by you, in your name)', 'Third-party service fees such as SMS, maps or payment processing', 'Store approval, which is decided by Apple and Google'],
    process: [
      { title: 'Discover', text: 'Users, core jobs, constraints and the smallest valuable release.', duration: '1–2 weeks' },
      { title: 'Prototype', text: 'User flows and a clickable prototype you can test with real users.', duration: '1–3 weeks' },
      { title: 'Build', text: 'App, API and admin built in short, reviewable sprints.', duration: 'Scoped per project' },
      { title: 'Test', text: 'Device testing, performance and security checks.', duration: '1–2 weeks' },
      { title: 'Release', text: 'Store listings, submission support and launch monitoring.' },
      { title: 'Improve', text: 'Analytics, feedback loops and planned updates.', duration: 'Ongoing' },
    ],
    responsibilities: ['Create developer accounts in your company name', 'Give timely feedback on each sprint demo', 'Provide content, policies and test users'],
    deliverables: ['Prototype', 'App builds and source code', 'API documentation', 'Admin panel', 'Release checklist and handover documentation'],
    workCategories: ['Mobile Apps', 'Web Apps'],
    faqs: [
      { q: 'Native or cross-platform?', a: 'Cross-platform frameworks suit most business apps and reduce cost. We recommend native only when your app depends on platform-specific performance or features.' },
      { q: 'How much does an app cost?', a: 'It depends on features, platforms and integrations. Discovery produces a prioritised scope and a fixed estimate for the first release so there are no surprises.' },
      { q: 'Can you guarantee store approval?', a: 'No one can. We follow Apple and Google guidelines closely and support you through review, including any requested changes.' },
    ],
    related: ['website-development', 'branding', 'digital-marketing'],
    seoTitle: 'Mobile app development: Android, iOS & cross-platform',
    metaDescription: 'From product discovery and prototype to App Store release: Android, iOS and cross-platform apps with backend, admin and ongoing support.',
    note: 'Platform, third-party account and store fees are separate from our fees and are listed in every proposal.',
  },
  {
    slug: 'digital-marketing',
    name: 'Digital marketing',
    formValue: 'Digital marketing',
    icon: 'chart',
    cardTitle: 'Marketing that reaches the right people',
    cardText: 'SEO, paid campaigns, content and lead generation.',
    headline: 'Make every marketing activity work toward a business outcome.',
    intro:
      'We connect research, positioning, channels and tracking into one plan, then run it and report on what it delivers. You see what was spent, what it produced and what we will change next.',
    forWho: ['Businesses spending on marketing without clear results', 'Companies launching a product, location or service', 'Teams that need a senior plan and hands to run it'],
    problems: ['Activity without strategy', 'No reliable tracking from click to lead', 'Channels managed by different people who never talk'],
    included: [
      'Market, competitor and audience research',
      'Positioning and messaging',
      'Keyword and audience strategy',
      'Channel plan with budget split',
      'Campaign setup and creative',
      'Conversion tracking and dashboards',
      'Ongoing optimisation',
      'Monthly reporting and review call',
    ],
    excluded: ['Media spend, which is paid directly to the ad platforms', 'Large video or photo productions unless scoped'],
    process: [
      { title: 'Research', text: 'Audience, competitors, current performance and tracking audit.' },
      { title: 'Strategy', text: 'Positioning, channel plan, budget and KPIs agreed in writing.' },
      { title: 'Setup', text: 'Tracking, campaigns, landing pages and creative.' },
      { title: 'Run', text: 'Launch, monitor daily, optimise weekly.' },
      { title: 'Report', text: 'Monthly report: spend, leads, cost per lead and next actions.' },
    ],
    responsibilities: ['Grant access to ad, analytics and CRM accounts', 'Share sales feedback on lead quality', 'Approve creative and budgets'],
    deliverables: ['Strategy document', 'Campaign setup', 'Tracking plan', 'Monthly report and dashboard'],
    workCategories: ['SEO', 'Paid Campaigns', 'Social Media'],
    faqs: [
      { q: 'Is ad spend included in your fee?', a: 'No. Our fee covers strategy, setup, creative and management. Media spend is billed by the platforms to your own accounts, so you always see exactly what was spent.' },
      { q: 'How soon will I see results?', a: 'Paid campaigns can produce leads within weeks; SEO and content usually take months. We agree realistic milestones in the strategy, and we do not guarantee specific revenue or rankings.' },
      { q: 'What do your reports include?', a: 'Spend, reach, clicks, leads, cost per lead, conversion rate and what we learned, with the actions planned for next month.' },
    ],
    related: ['seo', 'paid-advertising', 'social-media-management'],
    seoTitle: 'Digital marketing strategy & management',
    metaDescription: 'Research-led digital marketing: positioning, channel plans, campaigns, tracking and transparent monthly reporting. Agency fee kept separate from ad spend.',
    note: 'Our agency fee is always shown separately from media spend.',
  },
  {
    slug: 'seo',
    name: 'SEO',
    formValue: 'SEO',
    icon: 'search',
    cardTitle: 'Get found by people already searching',
    cardText: 'Technical, on-page, content and local SEO.',
    headline: 'Be the clear, helpful answer when customers search.',
    intro:
      'We fix what stops search engines understanding your site, then build useful content and local signals that match what your customers actually search for. Every month you see what changed and why.',
    forWho: ['Local businesses competing in their city or region', 'Service companies whose buyers research before contacting', 'Sites that lost traffic after a redesign or migration'],
    problems: ['Pages not indexed or slow', 'Content that does not match search intent', 'Weak local presence on maps and reviews'],
    included: [
      'Technical SEO audit and fixes',
      'On-page optimisation of titles, headings and content',
      'Content planning based on real customer questions',
      'Local SEO and Google Business Profile optimisation',
      'Internal linking and site structure',
      'Structured data where eligible and accurate',
      'Search Console monitoring',
      'Monthly reporting',
    ],
    excluded: ['Buying links or any tactic against search engine guidelines', 'Guaranteed rankings or timelines'],
    process: [
      { title: 'Audit', text: 'Technical health, content, competitors and local presence.' },
      { title: 'Prioritise', text: 'An action plan ranked by impact and effort.' },
      { title: 'Fix & build', text: 'Technical fixes, page improvements and new content.' },
      { title: 'Measure', text: 'Search Console, analytics and lead tracking.' },
      { title: 'Iterate', text: 'Monthly review and next priorities.' },
    ],
    responsibilities: ['Provide CMS and Search Console access', 'Share expertise for content (we interview you)', 'Ask happy customers for reviews'],
    deliverables: ['Audit report', 'Prioritised roadmap', 'Optimised pages and new content', 'Monthly report'],
    workCategories: ['SEO'],
    faqs: [
      { q: 'Can you guarantee first-page rankings?', a: 'No, and nobody honestly can. Search engines decide rankings. We focus on the things that reliably help: a technically sound site, genuinely useful content and strong local signals.' },
      { q: 'How long does SEO take?', a: 'Technical fixes can help within weeks; meaningful growth from content usually takes three to six months or more, depending on competition.' },
      { q: 'Do you do local SEO?', a: 'Yes, including Google Business Profile optimisation, local landing pages with genuinely useful information, and review strategy.' },
    ],
    related: ['website-development', 'digital-marketing', 'paid-advertising'],
    seoTitle: 'SEO services: technical, content & local SEO',
    metaDescription: 'Technical SEO, on-page optimisation, content planning and local SEO with honest reporting. No guaranteed-ranking promises, just measurable improvement.',
    note: 'Rankings and timing cannot be guaranteed. We report on the work done and its measurable effect.',
  },
  {
    slug: 'social-media-management',
    name: 'Social media management',
    formValue: 'Social media management',
    icon: 'chat',
    cardTitle: 'Social media that builds a consistent brand',
    cardText: 'Planning, creative, publishing and community management.',
    headline: 'Show up consistently. Build a brand people remember.',
    intro:
      'We plan, create, schedule and publish your content, look after your community and report on what is working, so your brand shows up consistently without taking over your week.',
    forWho: ['Businesses posting irregularly or without a plan', 'Brands that need short-form video but lack the team', 'Companies that want comments and messages handled professionally'],
    problems: ['Inconsistent posting and off-brand visuals', 'No time to reply to comments and DMs', 'No idea which content drives enquiries'],
    included: [
      'Platform strategy and content pillars',
      'Monthly content calendar',
      'Post design and captions',
      'Reels and short-form video editing',
      'Scheduling and publishing',
      'Inbox and comment workflow',
      'Moderation and escalation rules',
      'Monthly performance report',
    ],
    excluded: ['Paid promotion budgets', 'On-location shoots unless scoped', 'Unlimited revisions (limits are stated in your proposal)'],
    process: [
      { title: 'Onboard', text: 'Objectives, audience, brand kit, access, approval contacts and escalation rules.' },
      { title: 'Strategy', text: 'Channels, content pillars, monthly themes, campaign dates and KPIs.' },
      { title: 'Produce', text: 'Briefs, copy, designs, video edits, captions and alt text.' },
      { title: 'Approve', text: 'You review the calendar; every approval is timestamped.' },
      { title: 'Publish', text: 'Scheduled through approved platform tools, with failed-post handling.' },
      { title: 'Engage & report', text: 'Community management and monthly reporting with learnings.' },
    ],
    responsibilities: ['Provide account access through official business roles', 'Approve content within the agreed window', 'Share news, offers and photos from your business'],
    deliverables: ['Social strategy', 'Monthly calendar', 'Designed posts and edited videos', 'Monthly report'],
    workCategories: ['Social Media'],
    faqs: [
      { q: 'How many posts do I get each month?', a: 'Monthly content quantities and revision limits are written into your proposal, based on the platforms and formats that suit your goals.' },
      { q: 'Which platforms do you manage?', a: 'Mainly Instagram, Facebook, LinkedIn, YouTube and Google Business Profile. We recommend other channels only when your audience is there and the effort is justified.' },
      { q: 'Do you need my passwords?', a: 'No. We use official business access such as Meta Business Suite roles and approved scheduling tools, so you stay in control.' },
    ],
    related: ['digital-marketing', 'branding', 'paid-advertising'],
    seoTitle: 'Social media management',
    metaDescription: 'Strategy, content calendars, design, short-form video, publishing and community management, with monthly reporting on reach, engagement and leads.',
  },
  {
    slug: 'paid-advertising',
    name: 'Paid advertising',
    formValue: 'Paid advertising',
    icon: 'target',
    cardTitle: 'Paid campaigns you can measure',
    cardText: 'Google Ads, Meta Ads and LinkedIn Ads.',
    headline: 'Turn ad spend into qualified enquiries, not just clicks.',
    intro:
      'We plan, build and manage paid campaigns on Google, Meta and LinkedIn with tracking set up properly from day one, so every decision is based on leads and sales rather than vanity metrics.',
    forWho: ['Businesses that need leads quickly', 'Brands launching a product or offer', 'Advertisers unsure whether their current spend is working'],
    problems: ['Campaigns optimised for clicks instead of leads', 'Broken or missing conversion tracking', 'Ad accounts owned by a previous agency'],
    included: ['Account audit or setup in your name', 'Conversion tracking: pixels, tags and events', 'Audience and keyword research', 'Ad copy and creative', 'Landing page recommendations', 'Bid and budget management', 'A/B testing', 'Monthly reporting'],
    excluded: ['Media spend, paid directly to Google, Meta or LinkedIn'],
    process: [
      { title: 'Audit', text: 'Accounts, tracking, past performance and landing pages.' },
      { title: 'Plan', text: 'Objectives, audiences, budget split and test plan.' },
      { title: 'Launch', text: 'Campaigns, creative and verified tracking.' },
      { title: 'Optimise', text: 'Weekly optimisation against cost per qualified lead.' },
      { title: 'Report', text: 'Monthly results and next tests.' },
    ],
    responsibilities: ['Own the ad accounts and payment method', 'Share lead-quality feedback from sales', 'Approve budgets and creative'],
    deliverables: ['Campaign plan', 'Live campaigns', 'Tracking verification', 'Monthly report'],
    workCategories: ['Paid Campaigns'],
    faqs: [
      { q: 'What budget do I need?', a: 'It depends on your market and goals. We recommend a minimum test budget during planning and scale only when results justify it.' },
      { q: 'Who owns the ad accounts?', a: 'You do. Accounts are created or kept in your name and billed directly to you. We work with manager access.' },
    ],
    related: ['digital-marketing', 'seo', 'website-development'],
    seoTitle: 'Paid advertising: Google Ads, Meta Ads & LinkedIn Ads',
    metaDescription: 'Paid campaigns built around qualified leads: verified tracking, clear budgets, weekly optimisation and monthly reports. Media spend stays in your accounts.',
    note: 'Media spend is separate from our management fee and is billed to your own ad accounts.',
  },
  {
    slug: 'branding',
    name: 'Branding, automation & care',
    formValue: 'Branding & design',
    icon: 'pen',
    cardTitle: 'Brand, automation and ongoing care',
    cardText: 'Identity, design systems, CRM automation and website care.',
    headline: 'A brand that looks as good as the work you do, and systems that keep it running.',
    intro:
      'We create brand identities and design systems, set up the automation that follows up leads for you, and keep your website secure, updated and backed up after launch.',
    forWho: ['New businesses that need an identity before launch', 'Established businesses whose brand has drifted', 'Teams losing leads to slow follow-up', 'Owners who want their website looked after'],
    problems: ['Inconsistent visuals across channels', 'Leads followed up late or not at all', 'Websites left without updates or backups'],
    included: [
      'Logo systems and brand guidelines',
      'Design systems, pitch decks and marketing collateral',
      'Campaign assets',
      'CRM setup, lead capture and routing',
      'Email and WhatsApp follow-up automation',
      'GA4, Tag Manager and conversion tracking',
      'Website care: updates, backups, uptime monitoring and support',
    ],
    excluded: ['Software subscriptions (CRM, email platform), billed at cost or to you', 'Printing costs'],
    process: [
      { title: 'Discover', text: 'Audience, positioning, competitors and current assets.' },
      { title: 'Create', text: 'Concepts, refinement and final identity or system.' },
      { title: 'Implement', text: 'Guidelines, templates, automations and tracking.' },
      { title: 'Care', text: 'Monthly maintenance, monitoring and support.' },
    ],
    responsibilities: ['Share business goals and preferences', 'Provide feedback in consolidated rounds', 'Give access to systems to be automated'],
    deliverables: ['Logo files and brand guidelines', 'Templates and collateral', 'Configured CRM and automations', 'Care plan reports'],
    workCategories: ['Branding', 'Websites'],
    faqs: [
      { q: 'How many logo concepts do I get?', a: 'Concept and revision rounds are defined in your proposal so the process stays focused.' },
      { q: 'Which CRM do you work with?', a: 'We recommend a CRM based on your team size and budget and can set up popular platforms or work with the one you already use.' },
      { q: 'What does website care include?', a: 'Software updates, daily backups with tested restores, uptime and security monitoring, small content changes and a monthly health report.' },
    ],
    related: ['website-development', 'social-media-management', 'digital-marketing'],
    seoTitle: 'Branding, marketing automation & website care',
    metaDescription: 'Brand identity, design systems, CRM and lead automation, analytics implementation and website care with backups, updates and monitoring.',
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);

export const addOns = [
  { title: 'Brand identity & graphic design', text: 'Logo systems, brand guidelines, pitch decks and marketing collateral.', icon: 'pen' as IconName },
  { title: 'Marketing automation & CRM', text: 'Lead capture, routing, email and WhatsApp follow-up, pipeline reporting.', icon: 'bolt' as IconName },
  { title: 'Analytics & conversion tracking', text: 'GA4, Search Console, Tag Manager, ad pixels and event measurement.', icon: 'gauge' as IconName },
  { title: 'Hosting, security & care', text: 'Backups, updates, domain and email setup, accessibility and support.', icon: 'shield' as IconName },
];

export const SERVICE_OPTIONS = [
  'Website development',
  'Mobile app development',
  'Digital marketing',
  'SEO',
  'Social media management',
  'Paid advertising',
  'Branding & design',
  'Marketing automation & CRM',
  'Analytics & tracking',
  'Website care & maintenance',
  'Not sure yet',
];
