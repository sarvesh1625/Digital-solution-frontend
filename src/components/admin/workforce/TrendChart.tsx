'use client';

import { useState } from 'react';

export interface Point { key: string; label: string; leads: number; registrations: number }

// Categorical slots 1 and 2 of the validated reference palette (light surface).
const C_LEADS = '#257de0';
const C_REG = '#f47230';

function niceMax(v: number) {
  if (v <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * pow >= v) return m * pow;
  return 10 * pow;
}

/** Bar path with 4px rounded top corners, anchored square to the baseline. */
function barPath(x: number, y: number, w: number, h: number) {
  if (h <= 0) return '';
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/** Grouped bars: new leads vs registrations per period, with hover/focus tooltip and a table view. */
export function TrendChart({ data, title, onSelect, selectedKey }: { data: Point[]; title: string; onSelect?: (key: string) => void; selectedKey?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const W = 820, H = 280, L = 40, R = 12, T = 16, B = 44;
  const max = niceMax(Math.max(1, ...data.flatMap((d) => [d.leads, d.registrations])));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t * 10) / 10);
  const plotW = W - L - R, plotH = H - T - B;
  const step = plotW / data.length;
  const barW = Math.max(4, Math.min(22, (step - 10) / 2));
  const y = (v: number) => T + plotH - (v / max) * plotH;

  return (
    <div className="panel">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', fontSize: '0.85rem' }}>
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><i className="legend-swatch" style={{ background: C_LEADS }} /> New leads</span>
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><i className="legend-swatch" style={{ background: C_REG }} /> Registrations</span>
          <button type="button" className="btn btn-ghost btn-sm" style={{ minHeight: 32 }} onClick={() => setShowTable((s) => !s)} aria-pressed={showTable}>{showTable ? 'Show chart' : 'Show table'}</button>
        </div>
      </div>
      {showTable ? (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Period</th><th>New leads</th><th>Registrations</th></tr></thead>
            <tbody>{data.map((d) => <tr key={d.key}><td>{d.label}</td><td>{d.leads}</td><td>{d.registrations}</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="chart-wrap" onMouseLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. Use "Show table" for exact values.`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={t === 0 ? '#b9b1a4' : '#ece6dc'} strokeWidth={1} />
                <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#5b6574">{t}</text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = L + step * i + step / 2;
              const x1 = cx - barW - 1; // 2px surface gap between the pair
              const x2 = cx + 1;
              const every = data.length > 12 ? Math.ceil(data.length / 8) : data.length > 8 ? 2 : 1;
              const showLabel = (data.length - 1 - i) % every === 0;
              return (
                <g key={d.key}>
                  {(hover === i || selectedKey === d.key) && <rect x={L + step * i + 1} y={T} width={step - 2} height={plotH} fill="#111824" opacity={selectedKey === d.key ? 0.08 : 0.04} rx={6} />}
                  <path d={barPath(x1, y(d.leads), barW, y(0) - y(d.leads))} fill={C_LEADS} />
                  <path d={barPath(x2, y(d.registrations), barW, y(0) - y(d.registrations))} fill={C_REG} />
                  {showLabel && <text x={cx} y={H - B + 18} textAnchor="middle" fontSize="11" fill="#5b6574">{d.label}</text>}
                  <rect
                    x={L + step * i}
                    y={T}
                    width={step}
                    height={plotH + 20}
                    fill="transparent"
                    tabIndex={0}
                    role="button"
                    aria-label={`${d.label}: ${d.leads} new leads, ${d.registrations} registrations${onSelect ? '. Press Enter to open this day' : ''}`}
                    aria-pressed={onSelect ? selectedKey === d.key : undefined}
                    onClick={onSelect ? () => onSelect(d.key) : undefined}
                    onKeyDown={onSelect ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(d.key); } } : undefined}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    style={{ outline: 'none', cursor: onSelect ? 'pointer' : 'default' }}
                  />
                </g>
              );
            })}
          </svg>
          {hover !== null && data[hover] && (
            <div className="chart-tooltip" style={{ left: `${((L + step * hover + step / 2) / W) * 100}%`, top: `${(Math.min(y(data[hover].leads), y(data[hover].registrations)) / H) * 100}%` }}>
              <strong>{data[hover].label}</strong>
              <div><i className="legend-swatch" style={{ background: C_LEADS, width: 9, height: 9 }} /> New leads: {data[hover].leads}</div>
              <div><i className="legend-swatch" style={{ background: C_REG, width: 9, height: 9 }} /> Registrations: {data[hover].registrations}</div>
              {onSelect && <div className="muted" style={{ fontSize: '0.72rem', marginTop: 2 }}>Click to open this day</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Horizontal bars for a breakdown (one series: leads), with the registered count as text. */
export function BreakdownBars({ title, rows }: { title: string; rows: { label: string; leads: number; registered?: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.leads));
  const shown = rows.filter((r) => r.leads > 0);
  return (
    <div className="panel">
      <h2>{title}</h2>
      {!shown.length ? <p className="muted" style={{ margin: 0 }}>No data yet.</p> : (
        <div className="bar-list">
          {shown.map((r) => (
            <div key={r.label} className="bar-row" style={{ gridTemplateColumns: '130px 1fr 92px' }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textTransform: 'capitalize' }} title={r.label}>{r.label.replace('_', ' ')}</span>
              <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${(r.leads / max) * 100}%`, display: 'block', background: C_LEADS }} /></span>
              <span style={{ textAlign: 'right', fontSize: '0.82rem' }}><strong>{r.leads}</strong>{r.registered !== undefined && <span className="muted"> · {r.registered} reg.</span>}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
