import { useId, useState } from 'react';
import { DICT, MONTHS_SHORT, formatHours, type Lang } from '@/i18n/translations';
import type { MonthlyBucket } from '@/domain/timesheet';

interface ProductiveHoursChartProps {
  buckets: MonthlyBucket[];
  lang: Lang;
}

export function ProductiveHoursChart({ buckets, lang }: ProductiveHoursChartProps) {
  const hatchId = useId();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const t = DICT[lang].overview;

  const maxTotal = Math.max(200, ...buckets.map((b) => Math.ceil(b.totalHours / 40) * 40));
  const chartW = 292;
  const chartH = 166;
  const padL = 30;
  const padR = 6;
  const padT = 10;
  const padB = 22;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const colStep = plotW / Math.max(1, buckets.length);
  const barW = Math.min(24, colStep * 0.72);
  const gapPx = 2.5;

  const yTicks = [0, Math.round(maxTotal * 0.25), Math.round(maxTotal * 0.5), Math.round(maxTotal * 0.75), maxTotal];
  const active = hoveredIdx !== null ? buckets[hoveredIdx] : null;

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--fg-primary)' }}>
          {t.productive} / {lang === 'es' ? 'Admin' : 'Admin'}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 10.5, color: 'var(--fg-muted)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: 'var(--accent-1)' }} />
            {t.productive}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: 'var(--bg-bar-loss)' }} />
            Admin
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        role="img"
        aria-label={`${t.hoursChartTitle}: ${t.hoursChartSub}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        <defs>
          <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <rect width="6" height="6" fill="var(--accent-1)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.34)" strokeWidth="2.1" />
          </pattern>
        </defs>

        {yTicks.map((tick) => {
          const y = padT + plotH - (tick / maxTotal) * plotH;
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="var(--border-subtle)" strokeDasharray={tick === 0 ? undefined : '2 3'} />
              <text x={padL - 5} y={y + 3.5} textAnchor="end" fontSize="9" fill="var(--fg-muted)" className="tabular">
                {tick}h
              </text>
            </g>
          );
        })}

        {buckets.map((b, idx) => {
          const x = padL + idx * colStep + (colStep - barW) / 2;
          const adminH = (b.adminHours / maxTotal) * plotH;
          const prodH = Math.max(b.productiveHours > 0 ? 4 : 0, (b.productiveHours / maxTotal) * plotH - (adminH > 0 ? gapPx : 0));
          const adminY = padT + plotH - adminH;
          const prodY = adminY - (adminH > 0 ? gapPx : 0) - prodH;
          const isHov = hoveredIdx === idx;
          const label = MONTHS_SHORT[lang][b.monthIndex] ?? b.monthKey.slice(5);

          return (
            <g
              key={b.monthKey}
              tabIndex={0}
              role="button"
              aria-label={`${label} ${b.year}: ${formatHours(b.productiveHours)} ${t.productive}, ${formatHours(b.adminHours)} Admin`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer', outline: 'none' }}
            >
              {adminH > 0 && (
                <rect
                  x={x}
                  y={adminY}
                  width={barW}
                  height={adminH}
                  rx={4}
                  fill="var(--bg-bar-loss)"
                  opacity={hoveredIdx !== null && !isHov ? 0.5 : 1}
                />
              )}
              {prodH > 0 && (
                <rect
                  x={x}
                  y={prodY}
                  width={barW}
                  height={prodH}
                  rx={4}
                  fill={`url(#${hatchId})`}
                  opacity={hoveredIdx !== null && !isHov ? 0.5 : 1}
                />
              )}
              <text
                x={x + barW / 2}
                y={chartH - 5}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight={isHov ? 700 : 500}
                fill={isHov ? 'var(--fg-primary)' : 'var(--fg-muted)'}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {active && hoveredIdx !== null && (
        <div
          role="status"
          style={{
            position: 'absolute',
            top: 24,
            left: `${Math.min(60, Math.max(6, (hoveredIdx / Math.max(1, buckets.length)) * 100))}%`,
            background: 'var(--bg-tooltip)',
            color: 'var(--fg-tooltip)',
            padding: '7px 10px',
            borderRadius: 10,
            fontSize: 11,
            boxShadow: 'var(--shadow-popover)',
            pointerEvents: 'none',
            zIndex: 10,
            minWidth: 135,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 3 }}>
            {MONTHS_SHORT[lang][active.monthIndex]} {active.year} ({formatHours(active.totalHours)})
          </div>
          <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span>{t.productive}</span>
            <strong>{formatHours(active.productiveHours)}</strong>
          </div>
          <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span>Admin</span>
            <strong>{formatHours(active.adminHours)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
