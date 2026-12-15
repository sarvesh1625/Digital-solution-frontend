// Central brand + contact configuration. Every value is an editable placeholder until the owner confirms it.
const env = (v: string | undefined, fallback = '') => (v && v.trim() ? v.trim() : fallback);

export const site = {
  name: env(process.env.NEXT_PUBLIC_AGENCY_NAME, '[AGENCY NAME]'),
  url: env(process.env.NEXT_PUBLIC_SITE_URL, 'http://localhost:3000').replace(/\/$/, ''),
  tagline: 'Build it. Launch it. Market it. Manage it. Grow it.',
  description:
    'A full-service digital growth and technology partner. We design and build websites and apps, run marketing that reaches the right audience, and manage your social presence, all under one roof.',
  phone: env(process.env.NEXT_PUBLIC_PHONE, '[PHONE]'),
  phoneLink: env(process.env.NEXT_PUBLIC_PHONE_LINK),
  email: env(process.env.NEXT_PUBLIC_EMAIL, '[EMAIL]'),
  address: env(process.env.NEXT_PUBLIC_ADDRESS, '[OFFICE ADDRESS]'),
  whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP),
  hours: 'Monday to Friday, 9:30 AM to 6:30 PM IST',
  bookingUrl: env(process.env.NEXT_PUBLIC_BOOKING_URL),
  gaId: env(process.env.NEXT_PUBLIC_GA_ID),
  social: [
    { name: 'LinkedIn', url: env(process.env.NEXT_PUBLIC_LINKEDIN_URL) },
    { name: 'Instagram', url: env(process.env.NEXT_PUBLIC_INSTAGRAM_URL) },
    { name: 'Facebook', url: env(process.env.NEXT_PUBLIC_FACEBOOK_URL) },
    { name: 'YouTube', url: env(process.env.NEXT_PUBLIC_YOUTUBE_URL) },
  ].filter((s) => s.url), // Never show icons that lead nowhere.
};

export const hasRealEmail = !site.email.startsWith('[');
export const whatsappLink = (text = 'Hi, I would like to discuss a project.') =>
  site.whatsapp ? `https://wa.me/${site.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : '';

export const mainNav = [
  { label: 'Services', href: '/services/', mega: true },
  { label: 'Industries', href: '/industries/' },
  { label: 'Work', href: '/work/' },
  { label: 'About', href: '/about/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'Contact', href: '/contact/' },
];
