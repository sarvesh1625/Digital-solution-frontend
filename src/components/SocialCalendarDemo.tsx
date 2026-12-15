'use client';

import { useState } from 'react';

type Status = 'draft' | 'awaiting' | 'approved' | 'scheduled' | 'published' | 'failed';
interface Post { day: number; platform: string; title: string; status: Status; caption: string; color: string }

const STATUS_LABEL: Record<Status, string> = { draft: 'Draft', awaiting: 'Awaiting approval', approved: 'Approved', scheduled: 'Scheduled', published: 'Published', failed: 'Failed' };
const STATUS_COLOR: Record<Status, string> = { draft: '#8a94a3', awaiting: '#c98a00', approved: '#2563eb', scheduled: '#7c3aed', published: '#047857', failed: '#b42318' };

// Sample content for a fictional café brand. Demonstration only.
const POSTS: Post[] = [
  { day: 2, platform: 'Instagram', title: 'Reel: morning prep', status: 'published', caption: 'From 6 AM dough to your 9 AM croissant. ☕ #behindthescenes', color: '#7a4a2a' },
  { day: 4, platform: 'LinkedIn', title: 'Founder story', status: 'published', caption: 'Why we chose local suppliers, and what it taught us about margins.', color: '#14324d' },
  { day: 8, platform: 'Facebook', title: 'Weekend offer', status: 'published', caption: 'Two coffees, one pastry, one happy Saturday.', color: '#0b3b2e' },
  { day: 10, platform: 'Instagram', title: 'Carousel: menu', status: 'failed', caption: 'New winter menu. Swipe to pick your favourite. (Failed: token expired — re-authorise and retry.)', color: '#2b2140' },
  { day: 12, platform: 'GBP', title: 'Holiday hours', status: 'scheduled', caption: 'Holiday opening hours are now live on our profile.', color: '#111824' },
  { day: 15, platform: 'Instagram', title: 'Customer spotlight', status: 'approved', caption: 'Meet Priya, our most loyal Tuesday regular (shared with permission).', color: '#7a4a2a' },
  { day: 18, platform: 'YouTube', title: 'Short: latte art', status: 'awaiting', caption: '30 seconds of latte art to calm your Monday.', color: '#14324d' },
  { day: 22, platform: 'LinkedIn', title: 'Hiring post', status: 'draft', caption: 'We are hiring a weekend barista. Training provided.', color: '#0b3b2e' },
  { day: 25, platform: 'Instagram', title: 'Festive reel', status: 'draft', caption: 'Festive specials, made by hand.', color: '#2b2140' },
];

const FIRST_DOW = 1; // month starts on a Tuesday (0 = Monday)
const DAYS = 31;

export function SocialCalendarDemo() {
  const [selected, setSelected] = useState<Post>(POSTS[5]);
  const cells = Array.from({ length: Math.ceil((FIRST_DOW + DAYS) / 7) * 7 }, (_, i) => i - FIRST_DOW + 1);

  return (
    <div className="split wide-left" style={{ alignItems: 'start' }}>
      <div className="cal">
        <div className="cal-head">
          <div>
            <span className="badge-demo">Demo · sample data</span>
            <h3 style={{ margin: '0.5rem 0 0', fontSize: '1.1rem' }}>Content calendar: sample café brand</h3>
          </div>
          <div className="legend" aria-label="Status legend">
            {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
              <span key={s}><i style={{ background: STATUS_COLOR[s] }} />{STATUS_LABEL[s]}</span>
            ))}
          </div>
        </div>
        <div className="cal-grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="cal-dow">{d}</div>)}
          {cells.map((d, i) => {
            const valid = d >= 1 && d <= DAYS;
            const posts = valid ? POSTS.filter((p) => p.day === d) : [];
            return (
              <div key={i} className={`cal-day${valid ? '' : ' empty'}`}>
                {valid && <div className="d">{d}</div>}
                {posts.map((p) => (
                  <button key={p.title} type="button" className={`cal-post st-${p.status}`} aria-pressed={selected === p} onClick={() => setSelected(p)} aria-label={`${p.platform}: ${p.title}, ${STATUS_LABEL[p.status]}. Show preview.`}>
                    <strong>{p.platform}</strong><br />{p.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <div className="post-preview" aria-live="polite">
          <div className="ph">
            <span className="avatar" aria-hidden="true">BC</span>
            <div>
              <strong style={{ fontSize: '0.92rem' }}>Bean &amp; Crumb (sample)</strong>
              <div className="muted" style={{ fontSize: '0.78rem' }}>{selected.platform} · Day {selected.day}</div>
            </div>
          </div>
          <div className="img" style={{ background: selected.color }}>{selected.title}</div>
          <div className="cap">
            <p style={{ margin: '0 0 0.6rem' }}>{selected.caption}</p>
            <span className="status" style={{ background: `${STATUS_COLOR[selected.status]}22`, color: STATUS_COLOR[selected.status] }}>{STATUS_LABEL[selected.status]}</span>
          </div>
        </div>
        <p className="muted" style={{ fontSize: '0.88rem', marginTop: '1rem' }}>
          This is a demonstration of how we plan and approve content with clients. It is not connected to any real account. We only publish to your channels after you authorise access through each platform&apos;s official tools.
        </p>
      </div>
    </div>
  );
}
