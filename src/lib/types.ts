export interface Metric {
  label: string;
  value: string;
  source: string;
  period: string;
  baseline?: string;
  attribution?: string;
  clientProvided?: boolean;
}

export interface CaseStudy {
  id?: number;
  slug: string;
  title: string;
  client: string | null;
  industry: string | null;
  categories: string[];
  services: string[];
  summary: string | null;
  challenge: string | null;
  objectives: string | null;
  approach: string | null;
  deliverables: string[];
  timeframe: string | null;
  metrics: Metric[];
  evidence: string | null;
  clientQuote: string | null;
  quoteAuthor: string | null;
  lessons: string | null;
  permission?: boolean;
  featured?: boolean;
  status?: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface ContentItem {
  id?: number;
  type: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string | null;
  meta: Record<string, unknown>;
  status?: string;
  publishedAt?: string | null;
  seoTitle?: string | null;
  metaDescription?: string | null;
  updatedAt?: string | null;
}
