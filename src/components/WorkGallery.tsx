'use client';

import { useMemo, useState } from 'react';
import type { CaseStudy } from '@/lib/types';
import { CaseStudyCard } from './CaseStudyCard';

export const WORK_FILTERS = ['All', 'Websites', 'E-commerce', 'Web Apps', 'Mobile Apps', 'SEO', 'Paid Campaigns', 'Social Media', 'Branding'];

export function WorkGallery({ items, initialFilter = 'All' }: { items: CaseStudy[]; initialFilter?: string }) {
  const [filter, setFilter] = useState(initialFilter);
  const [q, setQ] = useState('');
  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((cs) => {
      if (filter !== 'All' && !cs.categories.includes(filter)) return false;
      if (!needle) return true;
      return [cs.title, cs.client, cs.industry, cs.challenge, ...cs.services].filter(Boolean).join(' ').toLowerCase().includes(needle);
    });
  }, [items, filter, q]);

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'end', marginBottom: '1rem' }}>
        <div className="filters" role="group" aria-label="Filter projects by type" style={{ marginBottom: 0 }}>
          {WORK_FILTERS.map((f) => (
            <button key={f} type="button" className="filter-btn" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <div className="field search-input">
          <label htmlFor="work-search" className="sr-only">Search projects</label>
          <input id="work-search" type="search" placeholder="Search projects, industries, services" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <p className="muted" role="status" aria-live="polite" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Showing {visible.length} of {items.length} projects{filter !== 'All' ? ` in ${filter}` : ''}.
      </p>
      {visible.length ? (
        <div className="grid grid-3">
          {visible.map((cs) => (
            <CaseStudyCard key={cs.slug} cs={cs} index={items.indexOf(cs)} headingLevel={2} />
          ))}
        </div>
      ) : (
        <div className="card">
          <h2 style={{ fontSize: '1.3rem' }}>No published projects in this category yet</h2>
          <p className="muted">We only publish work with client permission and verified results. Ask us for relevant examples on a call.</p>
        </div>
      )}
    </>
  );
}
