import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { services } from '@/lib/services';
import { getCaseStudies, getInsights } from '@/lib/api';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPaths = ['/', '/services/', '/industries/', '/work/', '/about/', '/process/', '/pricing-or-packages/', '/insights/', '/contact/', '/privacy-policy/', '/terms/', '/cookie-policy/'];
  const [cases, insights] = await Promise.all([getCaseStudies(), getInsights()]);
  return [
    ...staticPaths.map((p) => ({ url: `${site.url}${p}`, lastModified: now, changeFrequency: 'monthly' as const, priority: p === '/' ? 1 : 0.7 })),
    ...services.map((s) => ({ url: `${site.url}/${s.slug}/`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.9 })),
    ...cases.map((c) => ({ url: `${site.url}/case-studies/${c.slug}/`, lastModified: c.updatedAt ? new Date(c.updatedAt) : now, priority: 0.6 })),
    ...insights.map((p) => ({ url: `${site.url}/insights/${p.slug}/`, lastModified: p.updatedAt ? new Date(p.updatedAt) : now, priority: 0.5 })),
  ];
}
