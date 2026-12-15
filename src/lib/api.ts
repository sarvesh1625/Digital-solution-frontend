import type { CaseStudy, ContentItem } from './types';
import { fallbackCaseStudies, fallbackInsights } from './fallback';

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');
const SERVER_API = (process.env.API_URL_INTERNAL || API_URL).replace(/\/$/, '');

type CmsResult<T> = { ok: true; data: T } | { ok: false; notFound: boolean };

/**
 * Server-side CMS fetch with incremental revalidation (60s). If the API is unreachable (for example
 * during a build without the backend running) callers fall back to bundled content so pages still render.
 */
async function cmsGet<T>(path: string): Promise<CmsResult<T>> {
  try {
    const res = await fetch(`${SERVER_API}${path}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return { ok: false, notFound: res.status === 404 };
    return { ok: true, data: (await res.json()) as T };
  } catch {
    return { ok: false, notFound: false };
  }
}

export async function getCaseStudies(): Promise<CaseStudy[]> {
  const r = await cmsGet<{ items: CaseStudy[] }>('/case-studies');
  return r.ok ? r.data.items : fallbackCaseStudies;
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  const r = await cmsGet<{ item: CaseStudy }>(`/case-studies/${encodeURIComponent(slug)}`);
  if (r.ok) return r.data.item;
  if (r.notFound) return null;
  return fallbackCaseStudies.find((c) => c.slug === slug) ?? null;
}

export async function getInsights(): Promise<ContentItem[]> {
  const r = await cmsGet<{ items: ContentItem[] }>('/content?type=insight');
  return r.ok ? r.data.items : fallbackInsights;
}

export async function getInsight(slug: string): Promise<ContentItem | null> {
  const r = await cmsGet<{ item: ContentItem }>(`/content/insight/${encodeURIComponent(slug)}`);
  if (r.ok) return r.data.item;
  if (r.notFound) return null;
  return fallbackInsights.find((c) => c.slug === slug) ?? null;
}

export async function getContentList(type: 'team' | 'testimonial' | 'faq'): Promise<ContentItem[]> {
  const r = await cmsGet<{ items: ContentItem[] }>(`/content?type=${type}`);
  return r.ok ? r.data.items : [];
}

export type ApiError = Error & { status: number; fields?: Record<string, string>; data?: unknown };

/** Browser-side helper for forms and the admin dashboard. */
export async function apiFetch<T = unknown>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<T> {
  const { token, headers, ...rest } = init;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(headers || {}) },
  });
  if (res.status === 204) return undefined as T;
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const err = new Error((isJson && body?.error) || `Request failed (${res.status})`) as ApiError;
    err.status = res.status;
    err.fields = isJson ? body?.fields : undefined;
    err.data = body;
    throw err;
  }
  return body as T;
}
