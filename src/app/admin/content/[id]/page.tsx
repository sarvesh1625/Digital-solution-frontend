'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import type { ApiError } from '@/lib/api';
import type { ContentItem } from '@/lib/types';
import { useAdmin, ErrorBox } from '@/components/admin/AdminContext';

function Editor() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const isNew = id === 'new';
  const router = useRouter();
  const { api, can } = useAdmin();
  const [c, setC] = useState<Partial<ContentItem>>({ type: search.get('type') || 'insight', title: '', slug: '', excerpt: '', body: '', meta: {}, status: 'draft', seoTitle: '', metaDescription: '' });
  const [metaText, setMetaText] = useState('{}');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!isNew) api<{ item: ContentItem }>(`/content/${id}`).then((d) => { setC(d.item); setMetaText(JSON.stringify(d.item.meta || {}, null, 2)); }).catch((e) => setError(e.message));
  }, [api, id, isNew]);

  const set = (k: keyof ContentItem) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setC({ ...c, [k]: e.target.value });
  const meta = (() => { try { return JSON.parse(metaText) as Record<string, unknown>; } catch { return null; } })();
  const setMetaField = (k: string, v: unknown) => { const m = { ...(meta || {}), [k]: v }; setMetaText(JSON.stringify(m, null, 2)); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!meta) return setError('Extra fields must be valid JSON');
    setError(null);
    const body = { type: c.type, title: c.title, slug: c.slug || undefined, excerpt: c.excerpt || null, body: c.body || null, meta, status: c.status, seoTitle: c.seoTitle || null, metaDescription: c.metaDescription || null };
    try {
      const res = await api<{ item: ContentItem }>(isNew ? '/content' : `/content/${id}`, { method: isNew ? 'POST' : 'PUT', body: JSON.stringify(body) });
      if (isNew) router.replace(`/admin/content/${res.item.id}/`);
      else { setSaved(true); setTimeout(() => setSaved(false), 2500); }
    } catch (err) { setError((err as ApiError).message); }
  }

  async function remove() {
    if (!window.confirm('Delete this item?')) return;
    await api(`/content/${id}`, { method: 'DELETE' });
    router.push('/admin/content/');
  }

  return (
    <form className="form" onSubmit={save} noValidate>
      <p><Link href="/admin/content/">← Content</Link></p>
      <div className="admin-top"><h1>{isNew ? `New ${c.type}` : c.title}</h1>{can('content:write') && <button className="btn btn-primary btn-sm" type="submit">Save</button>}</div>
      <ErrorBox error={error} />
      {saved && <div className="alert alert-success" role="status">Saved.</div>}
      <div className="grid grid-2">
        <div className="panel form">
          <div className="form-row">
            <div className="field"><label htmlFor="type">Type</label><select id="type" value={c.type} onChange={set('type')} disabled={!isNew}>{['insight', 'page', 'faq', 'team', 'testimonial'].map((t) => <option key={t}>{t}</option>)}</select></div>
            <div className="field"><label htmlFor="status">Status</label><select id="status" value={c.status} onChange={set('status')}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          </div>
          <div className="field"><label htmlFor="title">{c.type === 'team' ? 'Name' : c.type === 'testimonial' ? 'Person & company' : c.type === 'faq' ? 'Question' : 'Title'}</label><input id="title" type="text" value={c.title} onChange={set('title')} /></div>
          <div className="field"><label htmlFor="slug">Slug</label><input id="slug" type="text" value={c.slug} onChange={set('slug')} /><span className="hint">Leave empty to generate from the title.</span></div>
          <div className="field"><label htmlFor="excerpt">{c.type === 'team' ? 'Short bio' : 'Excerpt'}</label><textarea id="excerpt" style={{ minHeight: 80 }} value={c.excerpt || ''} onChange={set('excerpt')} /></div>
        </div>
        <div className="panel form">
          {c.type === 'insight' && (
            <>
              <div className="form-row">
                <div className="field"><label htmlFor="cat">Category</label><input id="cat" type="text" value={String(meta?.category ?? '')} onChange={(e) => setMetaField('category', e.target.value)} /></div>
                <div className="field"><label htmlFor="rm">Read minutes</label><input id="rm" type="number" value={Number(meta?.readMinutes ?? 0) || ''} onChange={(e) => setMetaField('readMinutes', Number(e.target.value))} /></div>
              </div>
              <label className="checkbox"><input type="checkbox" checked={Boolean(meta?.leadMagnet)} onChange={(e) => setMetaField('leadMagnet', e.target.checked)} /><span>Offer a downloadable checklist (adds a consent-based download form)</span></label>
            </>
          )}
          {c.type === 'team' && <div className="field"><label htmlFor="role">Role</label><input id="role" type="text" value={String(meta?.role ?? '')} onChange={(e) => setMetaField('role', e.target.value)} /></div>}
          {c.type === 'testimonial' && <label className="checkbox"><input type="checkbox" checked={Boolean(meta?.permission)} onChange={(e) => setMetaField('permission', e.target.checked)} /><span><strong>Client permission recorded.</strong> Required to publish.</span></label>}
          <div className="field"><label htmlFor="seo">SEO title</label><input id="seo" type="text" value={c.seoTitle || ''} onChange={set('seoTitle')} /></div>
          <div className="field"><label htmlFor="md">Meta description</label><textarea id="md" style={{ minHeight: 80 }} value={c.metaDescription || ''} onChange={set('metaDescription')} /></div>
          <details><summary className="muted" style={{ cursor: 'pointer' }}>Advanced: extra fields (JSON)</summary><textarea aria-label="Extra fields JSON" style={{ fontFamily: 'monospace', fontSize: '0.85rem' }} value={metaText} onChange={(e) => setMetaText(e.target.value)} /></details>
        </div>
      </div>
      <div className="panel form">
        <div className="field"><label htmlFor="body">{c.type === 'testimonial' ? 'Quote' : c.type === 'faq' ? 'Answer' : 'Body'}</label><textarea id="body" style={{ minHeight: 360, fontFamily: 'ui-monospace, monospace', fontSize: '0.92rem' }} value={c.body || ''} onChange={set('body')} /><span className="hint">Supports ## headings, ### subheadings, - bullet lists, 1. numbered lists, **bold** and [links](https://…).</span></div>
      </div>
      <div className="btn-row">{can('content:write') && <button className="btn btn-primary" type="submit">Save</button>}{!isNew && can('content:write') && <button className="btn btn-ghost" type="button" onClick={remove}>Delete</button>}</div>
    </form>
  );
}

export default function ContentEditorPage() {
  return <Suspense><Editor /></Suspense>;
}
