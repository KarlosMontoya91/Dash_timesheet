import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Crown } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import {
  DICT,
  MONTHS_SHORT,
  formatHours,
  translateActivityType,
  translateCategory,
} from '@/i18n/translations';
import {
  computeGroupBreakdown,
  computeMonthlyBuckets,
  computePeriodSummary,
} from '@/domain/timesheet';
import type { TimesheetEntry } from '@/domain/types';

export function ProjectAnalyticsSection({ entries }: { entries: TimesheetEntry[] }) {
  const navigate = useNavigate();
  const lang = useTimesheetStore((s) => s.settings.lang);
  const monthlyTarget = useTimesheetStore((s) => s.settings.monthlyTargetHours);
  const t = DICT[lang].overview;

  const [perfTab, setPerfTab] = useState<'hours' | 'entries'>('hours');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [hoveredType, setHoveredType] = useState<string | null>(null);
  const hatchId = useId();

  const summary = useMemo(() => computePeriodSummary(entries), [entries]);
  const categories = useMemo(
    () => computeGroupBreakdown(entries, (e) => e.category, { limit: 5 }),
    [entries],
  );
  const topApps = useMemo(
    () => computeGroupBreakdown(entries, (e) => e.app, { excludeNoAplica: true, limit: 5 }),
    [entries],
  );
  const topDeps = useMemo(
    () => computeGroupBreakdown(entries, (e) => e.dependency, { excludeNoAplica: true, limit: 5 }),
    [entries],
  );
  const topTypes = useMemo(
    () => computeGroupBreakdown(entries, (e) => e.activityType, { limit: 5 }),
    [entries],
  );
  const monthly = useMemo(() => computeMonthlyBuckets(entries, 12), [entries]);

  const maxCatHrs = Math.max(1, ...categories.map((c) => c.hours));
  const maxAppHrs = Math.max(1, ...topApps.map((a) => a.hours));
  const maxDepHrs = Math.max(1, ...topDeps.map((d) => d.hours));

  const latestBucket = monthly[monthly.length - 1];
  const prevBucket = monthly[monthly.length - 2];
  const bestBucket = [...monthly].sort((a, b) => b.totalHours - a.totalHours)[0];
  const targetEntries = 22;

  return (
    <section aria-label={t.catPipelineTitle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Row 1: Category Breakdown + Top Applications */}
      <div className="ov-two-col">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
            <div>
              <h2 className="ov-card-title">{t.catPipelineTitle}</h2>
              <p className="ov-card-sub tabular">
                {formatHours(summary.totalHours)} {t.catPipelineSub}
              </p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/deals')}>
              {t.openBoard} <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {categories.map((cat, idx) => {
              const col = idx < 4 ? `var(--accent-${idx + 1})` : 'var(--status-success)';
              const pct = Math.max(8, Math.round((cat.hours / maxCatHrs) * 100));
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => navigate(`/activity?cat=${encodeURIComponent(cat.key)}`)}
                  style={{ border: 'none', background: 'transparent', padding: 0, textAlign: 'left', width: '100%' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, fontSize: 12.5 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 500 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: col }} />
                      <span>{translateCategory(cat.key, lang)}</span>
                      <span className="badge badge-neutral tabular" style={{ padding: '1px 7px', fontSize: 11 }}>
                        {cat.count}
                      </span>
                    </span>
                    <strong className="tabular">{formatHours(cat.hours)}</strong>
                  </div>
                  <div className="hatched-track">
                    <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: col, transition: 'width 400ms var(--ease-out-expo)' }} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="ov-mini-kpis">
            <div className="subcard" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{t.punctuality}</div>
              <div className="tabular" style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
                {summary.sameDayRatePct}%
              </div>
            </div>
            <div className="subcard" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{t.avgDay}</div>
              <div className="tabular" style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
                {formatHours(summary.avgHoursPerDay)}
              </div>
            </div>
            <div className="subcard" style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{t.workdays}</div>
              <div className="tabular" style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
                {summary.uniqueDays}
              </div>
            </div>
          </div>
        </div>

        {/* Top Applications */}
        <div className="card">
          <div style={{ marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.topAppsTitle}</h2>
            <p className="ov-card-sub">{t.topAppsSub}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {topApps.map((row, idx) => {
              const barColor = idx < 4 ? `var(--accent-${idx + 1})` : 'var(--bg-bar-loss)';
              const pct = Math.max(10, Math.round((row.hours / maxAppHrs) * 100));
              const initials = row.key
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase();
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => navigate(`/activity?q=${encodeURIComponent(row.key)}`)}
                  style={{ border: 'none', background: 'transparent', padding: 0, textAlign: 'left', width: '100%' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: barColor,
                          color: '#fff',
                          fontSize: 10.5,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {initials}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {row.key}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--fg-muted)' }} className="tabular">
                          {row.count} {t.totalRecords} · {row.sharePct}%
                        </div>
                      </div>
                    </div>
                    <strong className="tabular" style={{ fontSize: 13 }}>
                      {formatHours(row.hours)}
                    </strong>
                  </div>
                  <div className="hatched-track" style={{ height: 6 }}>
                    <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: barColor }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Monthly Performance vs Target */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
          <div>
            <h2 className="ov-card-title">{t.perfTitle}</h2>
            <p className="ov-card-sub">{t.perfSub}</p>
          </div>
          <div className="segmented-control" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={perfTab === 'hours'}
              className={`seg-btn ${perfTab === 'hours' ? 'is-active' : ''}`}
              onClick={() => setPerfTab('hours')}
            >
              {t.tabHours}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={perfTab === 'entries'}
              className={`seg-btn ${perfTab === 'entries' ? 'is-active' : ''}`}
              onClick={() => setPerfTab('entries')}
            >
              {t.tabEntries}
            </button>
          </div>
        </div>

        <div className="ov-perf-kpis">
          <div className="subcard" style={{ padding: 12 }}>
            <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>
              {t.latestMonth} ({latestBucket ? `${MONTHS_SHORT[lang][latestBucket.monthIndex]} ${latestBucket.year}` : ''})
            </div>
            <div className="tabular" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
              {latestBucket ? (perfTab === 'hours' ? formatHours(latestBucket.totalHours) : latestBucket.entriesCount) : '0 h'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--fg-muted)', marginTop: 4 }} className="tabular">
              {latestBucket
                ? `${Math.round(((perfTab === 'hours' ? latestBucket.totalHours : latestBucket.entriesCount) / (perfTab === 'hours' ? monthlyTarget : targetEntries)) * 100)}% ${t.ofGoal}`
                : ''}
            </div>
          </div>

          <div className="subcard" style={{ padding: 12 }}>
            <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>
              {t.prevMonth} ({prevBucket ? MONTHS_SHORT[lang][prevBucket.monthIndex] : ''})
            </div>
            <div className="tabular" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
              {prevBucket ? (perfTab === 'hours' ? formatHours(prevBucket.totalHours) : prevBucket.entriesCount) : '—'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--status-success)', fontWeight: 600, marginTop: 4 }}>
              {prevBucket && prevBucket.totalHours >= monthlyTarget ? t.goalHit : `${monthlyTarget} h ${t.targetLabel.toLowerCase()}`}
            </div>
          </div>

          <div className="subcard" style={{ padding: 12 }}>
            <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{t.bestMonth}</div>
            <div className="tabular" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
              {bestBucket ? `${MONTHS_SHORT[lang][bestBucket.monthIndex]} ${formatHours(bestBucket.totalHours, 0)}` : '—'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--fg-muted)', marginTop: 4 }} className="tabular">
              {bestBucket ? `${bestBucket.entriesCount} ${t.totalRecords} · ${bestBucket.year}` : ''}
            </div>
          </div>

          <div className="subcard" style={{ padding: 12 }}>
            <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{t.avgPerDay}</div>
            <div className="tabular" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
              {formatHours(summary.avgHoursPerDay)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--fg-muted)', marginTop: 4 }} className="tabular">
              {summary.uniqueDays} {t.workdays.toLowerCase()}
            </div>
          </div>
        </div>

        {/* Monthly vertical bar chart */}
        <div style={{ position: 'relative', marginTop: 14 }}>
          <svg
            viewBox="0 0 760 190"
            role="img"
            aria-label={t.perfTitle}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              <pattern id={hatchId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
                <rect width="7" height="7" fill="var(--accent-1)" />
                <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.38)" strokeWidth="2.2" />
              </pattern>
            </defs>

            {(() => {
              const targetVal = perfTab === 'hours' ? monthlyTarget : targetEntries;
              const maxDataVal = Math.max(
                targetVal * 1.25,
                ...monthly.map((m) => (perfTab === 'hours' ? m.totalHours : m.entriesCount)),
              );
              const maxVal = Math.ceil(maxDataVal / 20) * 20;
              const padL = 44;
              const padR = 16;
              const padT = 24;
              const padB = 26;
              const plotW = 760 - padL - padR;
              const plotH = 190 - padT - padB;
              const step = plotW / Math.max(1, monthly.length);
              const barW = Math.min(38, step * 0.56);
              const targetY = padT + plotH - (targetVal / maxVal) * plotH;
              const ticks = [0, Math.round(maxVal * 0.25), Math.round(maxVal * 0.5), Math.round(maxVal * 0.75), maxVal];

              return (
                <>
                  {ticks.map((tk) => {
                    const y = padT + plotH - (tk / maxVal) * plotH;
                    return (
                      <g key={tk}>
                        <line x1={padL} y1={y} x2={760 - padR} y2={y} stroke="var(--border-subtle)" />
                        <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="var(--fg-muted)" className="tabular">
                          {perfTab === 'hours' ? `${tk}h` : tk}
                        </text>
                      </g>
                    );
                  })}

                  <line x1={padL} y1={targetY} x2={760 - padR} y2={targetY} stroke="var(--accent-2)" strokeWidth="1.5" strokeDasharray="5 4" />
                  <text x={760 - padR} y={targetY - 6} textAnchor="end" fontSize="10" fontWeight="600" fill="var(--accent-2)">
                    {t.targetLabel} {perfTab === 'hours' ? `${monthlyTarget}h` : targetEntries}
                  </text>

                  {monthly.map((pt, idx) => {
                    const val = perfTab === 'hours' ? pt.totalHours : pt.entriesCount;
                    const hit = val >= targetVal;
                    const isLast = idx === monthly.length - 1;
                    const h = Math.max(6, (Math.min(val, maxVal) / maxVal) * plotH);
                    const x = padL + idx * step + (step - barW) / 2;
                    const y = padT + plotH - h;
                    const isHov = hoveredMonth === idx;
                    const label = MONTHS_SHORT[lang][pt.monthIndex];

                    return (
                      <g
                        key={pt.monthKey}
                        tabIndex={0}
                        role="button"
                        aria-label={`${label} ${pt.year}: ${formatHours(pt.totalHours)}, ${pt.entriesCount} ${t.totalRecords}`}
                        onMouseEnter={() => setHoveredMonth(idx)}
                        onMouseLeave={() => setHoveredMonth(null)}
                        onFocus={() => setHoveredMonth(idx)}
                        onBlur={() => setHoveredMonth(null)}
                        style={{ cursor: 'pointer', outline: 'none' }}
                      >
                        {isLast && (
                          <g transform={`translate(${x + barW / 2}, ${Math.max(12, y - 10)})`}>
                            <rect x="-21" y="-10" width="42" height="16" rx="8" fill="var(--bg-pill-active)" />
                            <text textAnchor="middle" y="1" fontSize="8.5" fontWeight="700" fill="var(--fg-pill-active)">
                              {t.nowBadge}
                            </text>
                          </g>
                        )}
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={h}
                          rx={7}
                          fill={isLast ? `url(#${hatchId})` : 'var(--accent-1)'}
                          opacity={isLast ? 1 : hit ? 0.92 : 0.42}
                          stroke={isHov ? 'var(--fg-primary)' : 'none'}
                          strokeWidth={isHov ? 1.5 : 0}
                        />
                        <text
                          x={x + barW / 2}
                          y={190 - 6}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight={isLast || isHov ? 700 : 500}
                          fill={isLast || isHov ? 'var(--fg-primary)' : 'var(--fg-muted)'}
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })}
                </>
              );
            })()}
          </svg>

          {hoveredMonth !== null && monthly[hoveredMonth] && (
            <div
              role="status"
              style={{
                position: 'absolute',
                top: 8,
                left: 56,
                background: 'var(--bg-tooltip)',
                color: 'var(--fg-tooltip)',
                padding: '7px 11px',
                borderRadius: 10,
                fontSize: 11.5,
                boxShadow: 'var(--shadow-popover)',
                pointerEvents: 'none',
              }}
            >
              <strong>
                {MONTHS_SHORT[lang][monthly[hoveredMonth].monthIndex]} {monthly[hoveredMonth].year}
              </strong>{' '}
              · <span className="tabular">{formatHours(monthly[hoveredMonth].totalHours)}</span> (
              {monthly[hoveredMonth].entriesCount} {t.totalRecords})
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Top Departments + Activity Types */}
      <div className="ov-two-col">
        <div className="card">
          <div style={{ marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.topDepsTitle}</h2>
            <p className="ov-card-sub">{t.topDepsSub}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {topDeps.map((dep, idx) => {
              const col = idx < 4 ? `var(--accent-${idx + 1})` : 'var(--bg-bar-loss)';
              const pct = Math.max(8, Math.round((dep.hours / maxDepHrs) * 100));
              return (
                <div key={dep.key}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span style={{ width: 20, textAlign: 'center', fontSize: 12, fontWeight: 700, color: idx === 0 ? '#eab308' : 'var(--fg-muted)' }}>
                        {idx === 0 ? <Crown size={14} /> : idx + 1}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {dep.key}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--fg-muted)' }} className="tabular">
                          {dep.count} {t.totalRecords} · {dep.sharePct}%
                        </div>
                      </div>
                    </div>
                    <strong className="tabular" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                      {formatHours(dep.hours)}
                    </strong>
                  </div>
                  <div className="hatched-track" style={{ height: 6 }}>
                    <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: col }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div style={{ marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.actTypesTitle}</h2>
            <p className="ov-card-sub">{t.actTypesSub}</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 10, alignItems: 'end', height: 174, paddingTop: 12 }}>
            {topTypes.map((tp, idx) => {
              const maxH = Math.max(1, ...topTypes.map((x) => x.hours));
              const barPx = Math.max(18, Math.round((tp.hours / maxH) * 106));
              const col = idx < 4 ? `var(--accent-${idx + 1})` : 'var(--bg-bar-loss)';
              const label = translateActivityType(tp.key, lang);
              const isHov = hoveredType === tp.key;

              return (
                <div
                  key={tp.key}
                  tabIndex={0}
                  onMouseEnter={() => setHoveredType(tp.key)}
                  onMouseLeave={() => setHoveredType(null)}
                  onFocus={() => setHoveredType(tp.key)}
                  onBlur={() => setHoveredType(null)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', position: 'relative' }}
                >
                  {isHov && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '100%',
                        marginBottom: 4,
                        background: 'var(--bg-tooltip)',
                        color: 'var(--fg-tooltip)',
                        padding: '5px 8px',
                        borderRadius: 8,
                        fontSize: 10.5,
                        whiteSpace: 'nowrap',
                        zIndex: 10,
                      }}
                    >
                      {label}: {formatHours(tp.hours)} ({tp.count} reg.)
                    </div>
                  )}
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 34,
                      height: barPx,
                      borderRadius: 8,
                      background: col,
                      transition: 'height 320ms var(--ease-out-expo)',
                    }}
                  />
                  <div style={{ textAlign: 'center', lineHeight: 1.2, width: '100%' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {label}
                    </div>
                    <div className="tabular" style={{ fontSize: 10, color: 'var(--fg-muted)' }}>
                      {formatHours(tp.hours, 0)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
