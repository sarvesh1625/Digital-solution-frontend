import type { Metadata } from 'next';
import { site } from './site';

export function pageMetadata({ title, description, path, noindex, type = 'website' }: { title: string; description: string; path: string; noindex?: boolean; type?: 'website' | 'article' }): Metadata {
  const url = `${site.url}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | ${site.name}`, description, url, siteName: site.name, type, images: [{ url: `${site.url}/og-image.svg`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description },
    robots: noindex ? { index: false, follow: false } : undefined,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${site.url}${it.path}` })),
  };
}

export function organizationJsonLd() {
  // Only emit fields that hold real values; placeholders like [PHONE] are omitted.
  const real = (v: string) => (v && !v.startsWith('[') ? v : undefined);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
    logo: `${site.url}/logo.svg`,
    email: real(site.email),
    telephone: real(site.phone),
    address: real(site.address),
    sameAs: site.social.map((s) => s.url),
  };
}
