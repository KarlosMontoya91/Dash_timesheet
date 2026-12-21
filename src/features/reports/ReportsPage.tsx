import { useMemo, useState } from 'react';
import { Calendar, Clock, Download, PieChart, Sparkles } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import {
  DICT,
  MONTHS_SHORT,
  formatHours,
  translateActivityType,
} from '@/i18n/translations';
import {
  computeGroupBreakdown,
  computeMonthlyBuckets,
  computePeriodSummary,
} from '@/domain/timesheet';
import { serializeTimesheetCsv } from '@/domain/csvParser';

type RangeKey = 'dec2026' | 'q4' | 'year2026' | 'all';

function smoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function ReportsPage() {
  const entries = useTimesheetStore((s) => s.entries);
  const lang = useTimesheetStore((s) => s.settings.lang);
  const profile = useTimesheetStore((s) => s.profile);
  const t = DICT[lang].reports;

  const [range, setRange] = useState<RangeKey>('year2026');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hoverCat, setHoverCat] = useState<string | null>(null);

  const rangeEntries = useMemo(() => {
    if (range === 'dec2026') return entries.filter((e) => e.day.startsWith('2026-12'));
    if (range === 'q4') {
      return entries.filter((e) => e.day >= '2026-10-01' && e.day <= '2026-12-31');
    }
    if (range === 'year2026') return entries.filter((e) => e.day.startsWith('2026'));
    return entries;
  }, [entries, range]);

  const summary = useMemo(() => computePeriodSummary(rangeEntries), [rangeEntries]);
  const buckets = useMemo(() => computeMonthlyBuckets(rangeEntries, 12), [rangeEntries]);
  const topTypes = useMemo(() => {
    const all = computeGroupBreakdown(rangeEntries, (e) => e.activityType);
    const top4 = all.slice(0, 4);
    const restHours = Math.round(all.slice(4).reduce((s, x) => s + x.hours, 0) * 10) / 10;
    const total = all.reduce((s, x) => s + x.hours, 0) || 1;
    const colors = ['var(--accent-1)', 'var(--accent-2)', 'var(--accent-3)', 'var(--accent-4)', 'var(--fg-subtle)'];
    const items = top4.map((item, i) => ({
      key: item.key,
      label: translateActivityType(item.key, lang),
      hours: item.hours,
      pct: Math.max(1, Math.round((item.hours / total) * 100)),
      color: colors[i],
    }));
    if (restHours > 0) {
      items.push({
        key: 'other',
        label: lang === 'es' ? 'Otras' : 'Other',
        hours: restHours,
        pct: Math.max(1, Math.round((restHours / total) * 100)),
        color: colors[4],
      });
    }
    return items;
  }, [rangeEntries, lang]);

  const handleExport = () => {
    const csv = serializeTimesheetCsv(rangeEntries, profile.fullName);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Spectra_Timesheet_${range}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Build curve points (at least 2 points for smooth chart)
  const curveSeries = buckets.length >= 2
    ? buckets.map((b) => ({
        label: `${MONTHS_SHORT[lang][b.monthIndex]}${range === 'all' ? ` '${b.year.slice(2)}` : ''}`,
        prod: b.productiveHours,
        admin: b.adminHours,
      }))
    : [
        { label: 'S1', prod: Math.round(summary.productiveHours * 0.45), admin: Math.round(summary.adminHours * 0.5) },
        { label: 'S2', prod: Math.round(summary.productiveHours * 0.55), admin: Math.round(summary.adminHours * 0.5) },
      ];

  const W = 520;
  const H = 225;
  const padL = 40;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxY = Math.max(100, Math.ceil(Math.max(...curveSeries.map((c) => Math.max(c.prod, c.admin))) / 40) * 40);

  const prodPts = curveSeries.map((c, i) => ({
    x: padL + (i / Math.max(1, curveSeries.length - 1)) * plotW,
    y: padT + plotH - (c.prod / maxY) * plotH,
  }));
  const adminPts = curveSeries.map((c, i) => ({
    x: padL + (i / Math.max(1, curveSeries.length - 1)) * plotW,
    y: padT + plotH - (c.admin / maxY) * plotH,
  }));

  const prodLine = smoothPath(prodPts);
  const adminLine = smoothPath(adminPts);
  const prodArea = `${prodLine} L ${prodPts[prodPts.length - 1].x} ${padT + plotH} L ${prodPts[0].x} ${padT + plotH} Z`;
  const adminArea = `${adminLine} L ${adminPts[adminPts.length - 1].x} ${padT + plotH} L ${adminPts[0].x} ${padT + plotH} Z`;

  const R = 62;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
        <div className="page-actions">
          <div className="segmented-control" role="tablist">
            {(
              [
                { key: 'dec2026', label: t.thisMonth },
                { key: 'q4', label: t.q4 },
                { key: 'year2026', label: t.year2026 },
                { key: 'all', label: t.allTime },
              ] as const
            ).map((r) => (
              <button
                key={r.key}
                type="button"
                role="tab"
                aria-selected={range === r.key}
                className={`seg-btn ${range === r.key ? 'is-active' : ''}`}
                onClick={() => {
                  setRange(r.key);
                  setHoverIdx(null);
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={14} /> {t.exportCsv}
          </button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="deals-kpis enter-group enter-delay-1">
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)' }}><Clock size={14} /></span>
            {t.totalHours}
          </div>
          <div className="deals-kpi-val tabular">{formatHours(summary.totalHours)}</div>
          <div className="deals-kpi-sub tabular">{summary.entryCount} {DICT[lang].overview.totalRecords}</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--status-success-bg)', color: 'var(--status-success)' }}><Sparkles size={14} /></span>
            {t.productiveHours}
          </div>
          <div className="deals-kpi-val tabular">{formatHours(summary.productiveHours)}</div>
          <div className="deals-kpi-sub tabular">{formatHours(summary.adminHours)} Admin</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--bg-inset)', color: 'var(--fg-secondary)' }}><Calendar size={14} /></span>
            {t.workdays}
          </div>
          <div className="deals-kpi-val tabular">{summary.uniqueDays}</div>
          <div className="deals-kpi-sub tabular">{formatHours(summary.avgHoursPerDay)} / {lang === 'es' ? 'día' : 'day'}</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--accent-2-tint)', color: 'var(--accent-2)' }}><PieChart size={14} /></span>
            {t.productivityRate}
          </div>
          <div className="deals-kpi-val tabular">{summary.productivePct}%</div>
          <div className="deals-kpi-sub">{lang === 'es' ? 'de horas productivas' : 'productive share'}</div>
        </div>
      </div>

      <div className="enter-group enter-delay-2" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(260px, 1fr)', gap: 16 }}>
        <section className="card" style={{ position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div>
              <h2 className="ov-card-title">{t.curveTitle}</h2>
              <p className="ov-card-sub">{t.curveSub}</p>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: 11.5, color: 'var(--fg-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--accent-1)' }} /> {DICT[lang].overview.productive}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--accent-2)' }} /> Admin
              </span>
            </div>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.curveTitle} style={{ width: '100%', height: 'auto', display: 'block' }}>
            <defs>
              <linearGradient id="ts-prod-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-1)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--accent-1)" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="ts-adm-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-2)" stopOpacity="0.24" />
                <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const val = Math.round(maxY * f);
              const y = padT + plotH - f * plotH;
              return (
                <g key={val}>
                  <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--border-subtle)" strokeDasharray={f === 0 ? undefined : '2 3'} />
                  <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="var(--fg-muted)" className="tabular">{val}h</text>
                </g>
              );
            })}

            <path d={prodArea} fill="url(#ts-prod-fill)" />
            <path d={adminArea} fill="url(#ts-adm-fill)" />
            <path d={prodLine} fill="none" stroke="var(--accent-1)" strokeWidth="2.3" strokeLinecap="round" />
            <path d={adminLine} fill="none" stroke="var(--accent-2)" strokeWidth="2.3" strokeLinecap="round" />

            {hoverIdx !== null && prodPts[hoverIdx] && (
              <line x1={prodPts[hoverIdx].x} y1={padT} x2={prodPts[hoverIdx].x} y2={padT + plotH} stroke="var(--border-strong)" strokeDasharray="3 3" />
            )}

            {curveSeries.map((c, idx) => (
              <g
                key={`${c.label}-${idx}`}
                tabIndex={0}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                onFocus={() => setHoverIdx(idx)}
                onBlur={() => setHoverIdx(null)}
                style={{ cursor: 'pointer', outline: 'none' }}
              >
                <rect x={prodPts[idx].x - 18} y={padT} width={36} height={plotH} fill="transparent" />
                <circle cx={prodPts[idx].x} cy={prodPts[idx].y} r={hoverIdx === idx ? 5 : 2.5} fill="var(--accent-1)" stroke="var(--bg-card)" strokeWidth="1.5" />
                <circle cx={adminPts[idx].x} cy={adminPts[idx].y} r={hoverIdx === idx ? 5 : 2.5} fill="var(--accent-2)" stroke="var(--bg-card)" strokeWidth="1.5" />
                <text x={prodPts[idx].x} y={H - 6} textAnchor="middle" fontSize="9.5" fill="var(--fg-muted)">{c.label}</text>
              </g>
            ))}
          </svg>

          {hoverIdx !== null && curveSeries[hoverIdx] && (
            <div role="status" style={{ position: 'absolute', top: 52, right: 20, background: 'var(--bg-tooltip)', color: 'var(--fg-tooltip)', padding: '7px 11px', borderRadius: 10, fontSize: 11.5, boxShadow: 'var(--shadow-popover)' }}>
              <strong>{curveSeries[hoverIdx].label}</strong> · {DICT[lang].overview.productive}{' '}
              <strong className="tabular">{formatHours(curveSeries[hoverIdx].prod)}</strong> · Admin{' '}
              <strong className="tabular">{formatHours(curveSeries[hoverIdx].admin)}</strong>
            </div>
          )}
        </section>

        <section className="card">
          <h2 className="ov-card-title" style={{ marginBottom: 10 }}>{t.donutTitle}</h2>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0 14px' }}>
            <svg width="168" height="168" viewBox="0 0 168 168" role="img" aria-label={t.donutTitle}>
              <g transform="rotate(-90 84 84)">
                {topTypes.map((cat) => {
                  const segLen = (cat.pct / 100) * C;
                  const dashArray = `${Math.max(2, segLen - 3)} ${C - Math.max(2, segLen - 3)}`;
                  const dashOffset = -offset;
                  offset += segLen;
                  return (
                    <circle
                      key={cat.key}
                      cx="84"
                      cy="84"
                      r={R}
                      fill="none"
                      stroke={cat.color}
                      strokeWidth={hoverCat === cat.key ? 22 : 18}
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      style={{ cursor: 'pointer', transition: 'stroke-width 180ms ease' }}
                      onMouseEnter={() => setHoverCat(cat.key)}
                      onMouseLeave={() => setHoverCat(null)}
                    />
                  );
                })}
              </g>
              <text x="84" y="70" textAnchor="middle" fontSize="10" fill="var(--fg-muted)">{t.donutCenter}</text>
              <text x="84" y="92" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--fg-primary)" className="tabular">
                {formatHours(summary.totalHours, 0)}
              </text>
              <text x="84" y="109" textAnchor="middle" fontSize="10" fill="var(--fg-muted)">{summary.entryCount} reg.</text>
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {topTypes.map((cat) => (
              <div key={cat.key} onMouseEnter={() => setHoverCat(cat.key)} onMouseLeave={() => setHoverCat(null)} style={{ display: 'grid', gridTemplateColumns: '105px 1fr 42px', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <span style={{ width: 7, height: 7, borderRadius: 2, background: cat.color, flexShrink: 0 }} />
                  {cat.label}
                </span>
                <div className="hatched-track" style={{ height: 5 }}>
                  <div style={{ width: `${Math.min(100, cat.pct * 2.4)}%`, height: '100%', background: cat.color, borderRadius: 999 }} />
                </div>
                <strong className="tabular" style={{ textAlign: 'right' }}>{cat.pct}%</strong>
              </div>
            ))}
          </div>

          <p style={{ marginTop: 12, fontSize: 11, color: 'var(--fg-muted)', lineHeight: 1.4 }}>{t.donutNote}</p>
        </section>
      </div>
    </div>
  );
}
