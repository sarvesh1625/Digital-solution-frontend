'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ApiError } from '@/lib/api';
import type { CaseStudy, Metric } from '@/lib/types';
import { useAdmin, ErrorBox } from '@/components/admin/AdminContext';
import { WORK_FILTERS } from '@/components/WorkGallery';

const empty: Partial<CaseStudy> = { title: '', slug: '', client: '', industry: '', categories: [], services: [], summary: '', challenge: '', objectives: '', approach: '', deliverables: [], timeframe: '', metrics: [], evidence: '', clientQuote: '', quoteAuthor: '', lessons: '', permission: false, featured: false, status: 'draft', seoTitle: '', metaDescription: '' };
const emptyMetric: Metric = { label: '', value: '', source: '', period: '', baseline: '', attribution: '', clientProvided: false };

export default function CaseStudyEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';
  const router = useRouter();
  const { api, can } = useAdmin();
  const [cs, setCs] = useState<Partial<CaseStudy>>(empty);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => { if (!isNew) api<{ item: CaseStudy }>(`/case-studies/${id}`).then((d) => setCs(d.item)).catch((e) => setError(e.message)); }, [api, id, isNew]);

  const set = (k: keyof CaseStudy) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setCs({ ...cs, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value });
  const setList = (k: 'services' | 'deliverables') => (e: React.ChangeEvent<HTMLTextAreaElement>) => setCs({ ...cs, [k]: e.target.value.split('\n') });
  const setMetric = (i: number, k: keyof Metric, v: string | boolean) => setCs({ ...cs, metrics: (cs.metrics || []).map((m, j) => (j === i ? { ...m, [k]: v } : m)) });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setFields({});
    const body = { ...cs, slug: cs.slug || undefined, services: (cs.services || []).map((s) => s.trim()).filter(Boolean), deliverables: (cs.deliverables || []).map((s) => s.trim()).filter(Boolean), metrics: (cs.metrics || []).map((m) => ({ ...m, baseline: m.baseline || undefined, attribution: m.attribution || undefined })) };
    delete (body as Record<string, unknown>).id; delete (body as Record<string, unknown>).publishedAt; delete (body as Record<string, unknown>).updatedAt;
    try {
      const res = await api<{ item: CaseStudy }>(isNew ? '/case-studies' : `/case-studies/${id}`, { method: isNew ? 'POST' : 'PUT', body: JSON.stringify(body) });
      if (isNew) router.replace(`/admin/case-studies/${res.item.id}/`);
      else { setCs(res.item); setSaved(true); setTimeout(() => setSaved(false), 2500); }
    } catch (err) { setError((err as ApiError).message); setFields((err as ApiError).fields || {}); }
  }

  async function remove() {
    if (!window.confirm('Delete this case study?')) return;
    await api(`/case-studies/${id}`, { method: 'DELETE' });
    router.push('/admin/case-studies/');
  }

  const F = ({ k, label, area, hint }: { k: keyof CaseStudy; label: string; area?: boolean; hint?: string }) => (
    <div className="field">
      <label htmlFor={`f-${k}`}>{label}</label>
      {area ? <textarea id={`f-${k}`} value={(cs[k] as string) || ''} onChange={set(k)} /> : <input id={`f-${k}`} type="text" value={(cs[k] as string) || ''} onChange={set(k)} aria-invalid={fields[k] ? true : undefined} />}
      {hint && <span className="hint">{hint}</span>}
      {fields[k] && <span className="error-text">{fields[k]}</span>}
    </div>
  );

  return (
    <form onSubmit={save} className="form" noValidate>
      <p><Link href="/admin/case-studies/">← Case studies</Link></p>
      <div className="admin-top"><h1>{isNew ? 'New case study' : cs.client || cs.title}</h1>
        <div className="btn-row">{!isNew && cs.status === 'published' && <Link className="btn btn-ghost btn-sm" href={`/case-studies/${cs.slug}/`} target="_blank">View</Link>}{can('content:write') && <button className="btn btn-primary btn-sm" type="submit">Save</button>}</div>
      </div>
      <ErrorBox error={error} />
      {saved && <div className="alert alert-success" role="status">Saved. The public page refreshes within a minute.</div>}
      <div className="grid grid-2">
        <div className="panel form">
          <h2>Basics</h2>
          {F({ k: 'title', label: 'Title' })}
          {F({ k: 'slug', label: 'URL slug', hint: 'Leave empty to generate from the title.' })}
          <div className="form-row">{F({ k: 'client', label: 'Client (only with permission)' })}{F({ k: 'industry', label: 'Industry' })}</div>
          {F({ k: 'timeframe', label: 'Timeframe' })}
          <fieldset className="field" style={{ border: 0, padding: 0 }}><legend>Portfolio filters</legend>
            <div className="radio-group">{WORK_FILTERS.filter((f) => f !== 'All').map((f) => (
              <label key={f}><input type="checkbox" checked={(cs.categories || []).includes(f)} onChange={(e) => setCs({ ...cs, categories: e.target.checked ? [...(cs.categories || []), f] : (cs.categories || []).filter((c) => c !== f) })} />{f}</label>
            ))}</div>
          </fieldset>
          <div className="field"><label htmlFor="f-services">Services delivered (one per line)</label><textarea id="f-services" value={(cs.services || []).join('\n')} onChange={setList('services')} /></div>
        </div>
        <div className="panel form">
          <h2>Publishing</h2>
          <label className="checkbox"><input type="checkbox" checked={!!cs.permission} onChange={set('permission')} /><span><strong>Client permission recorded.</strong> Required before publishing.</span></label>
          {fields.permission && <span className="error-text">{fields.permission}</span>}
          <label className="checkbox"><input type="checkbox" checked={!!cs.featured} onChange={set('featured')} /><span>Feature on the homepage</span></label>
          <div className="field"><label htmlFor="f-status">Status</label><select id="f-status" value={cs.status} onChange={set('status')}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          {F({ k: 'seoTitle', label: 'SEO title' })}
          {F({ k: 'metaDescription', label: 'Meta description', area: true, hint: 'About 150 characters.' })}
        </div>
      </div>
      <div className="panel form">
        <h2>Story</h2>
        {F({ k: 'summary', label: 'Summary', area: true })}
        {F({ k: 'challenge', label: 'Business challenge and baseline context', area: true })}
        {F({ k: 'objectives', label: 'Objectives and success metrics agreed before work', area: true })}
        {F({ k: 'approach', label: 'Research, strategy and creative/technical approach', area: true })}
        <div className="field"><label htmlFor="f-del">Work delivered (one per line)</label><textarea id="f-del" value={(cs.deliverables || []).join('\n')} onChange={setList('deliverables')} /></div>
        {F({ k: 'evidence', label: 'Evidence', area: true })}
        <div className="form-row">{F({ k: 'clientQuote', label: 'Client quote (approved)', area: true })}{F({ k: 'quoteAuthor', label: 'Quote author' })}</div>
        {F({ k: 'lessons', label: 'Lessons learned and next opportunity', area: true })}
      </div>
      <div className="panel form">
        <h2>Verified results</h2>
        <p className="muted" style={{ margin: 0 }}>Never invent figures. Record source system, date range, baseline and attribution for every metric, and whether the figure was provided by the client.</p>
        {fields.metrics && <span className="error-text">{fields.metrics}</span>}
        {(cs.metrics || []).map((m, i) => (
          <div key={i} className="card" style={{ padding: '1rem' }}>
            <div className="form-row">
              <div className="field"><label htmlFor={`m${i}l`}>Label</label><input id={`m${i}l`} type="text" value={m.label} onChange={(e) => setMetric(i, 'label', e.target.value)} /></div>
              <div className="field"><label htmlFor={`m${i}v`}>Value</label><input id={`m${i}v`} type="text" value={m.value} onChange={(e) => setMetric(i, 'value', e.target.value)} /></div>
              <div className="field"><label htmlFor={`m${i}s`}>Source system</label><input id={`m${i}s`} type="text" placeholder="e.g. GA4" value={m.source} onChange={(e) => setMetric(i, 'source', e.target.value)} aria-invalid={fields[`metrics.${i}.source`] ? true : undefined} />{fields[`metrics.${i}.source`] && <span className="error-text">{fields[`metrics.${i}.source`]}</span>}</div>
            </div>
            <div className="form-row">
              <div className="field"><label htmlFor={`m${i}p`}>Date range</label><input id={`m${i}p`} type="text" placeholder="Jan–Jun 2026" value={m.period} onChange={(e) => setMetric(i, 'period', e.target.value)} aria-invalid={fields[`metrics.${i}.period`] ? true : undefined} />{fields[`metrics.${i}.period`] && <span className="error-text">{fields[`metrics.${i}.period`]}</span>}</div>
              <div className="field"><label htmlFor={`m${i}b`}>Baseline</label><input id={`m${i}b`} type="text" value={m.baseline || ''} onChange={(e) => setMetric(i, 'baseline', e.target.value)} /></div>
              <div className="field"><label htmlFor={`m${i}a`}>Attribution method</label><input id={`m${i}a`} type="text" value={m.attribution || ''} onChange={(e) => setMetric(i, 'attribution', e.target.value)} /></div>
            </div>
            <div className="btn-row" style={{ justifyContent: 'space-between' }}>
              <label className="checkbox"><input type="checkbox" checked={!!m.clientProvided} onChange={(e) => setMetric(i, 'clientProvided', e.target.checked)} /><span>Client-provided figure</span></label>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCs({ ...cs, metrics: (cs.metrics || []).filter((_, j) => j !== i) })}>Remove</button>
            </div>
          </div>
        ))}
        <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setCs({ ...cs, metrics: [...(cs.metrics || []), { ...emptyMetric }] })}>Add metric</button></div>
      </div>
      <div className="btn-row">
        {can('content:write') && <button className="btn btn-primary" type="submit">Save case study</button>}
        {!isNew && can('content:write') && <button type="button" className="btn btn-ghost" onClick={remove}>Delete</button>}
      </div>
    </form>
  );
}
