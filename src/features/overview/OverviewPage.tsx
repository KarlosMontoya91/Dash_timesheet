import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  Clock,
  Filter,
  FolderKanban,
  Layers,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import {
  DICT,
  formatHours,
  getDynamicGreeting,
  translateAppOrDep,
  translateCategory,
} from '@/i18n/translations';
import {
  computeMonthlyBuckets,
  computePeriodSummary,
  computeYearTotals,
  filterEntriesByPeriod,
} from '@/domain/timesheet';
import { useCountUp } from '@/motion/useCountUp';
import { CategoryIconBadge } from '@/components/ActivityBadges';
import { ProductiveHoursChart } from '@/charts/ProductiveHoursChart';
import { ProjectAnalyticsSection } from './ProjectAnalyticsSection';
import type { ShellOutletContext } from '@/components/Shell';
import type { PeriodFilter } from '@/domain/types';
import './Overview.css';

export function OverviewPage({ shell }: { shell: ShellOutletContext }) {
  const navigate = useNavigate();
  const profile = useTimesheetStore((s) => s.profile);
  const settings = useTimesheetStore((s) => s.settings);
  const entries = useTimesheetStore((s) => s.entries);
  const setPeriod = useTimesheetStore((s) => s.setPeriod);

  const lang = settings.lang;
  const t = DICT[lang].overview;

  // Dynamic real-time clock for Buenos días / Buenas tardes / Buenas noches
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const [activityQuery, setActivityQuery] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [showCatsInMini, setShowCatsInMini] = useState(false);

  const periodEntries = useMemo(
    () => filterEntriesByPeriod(entries, settings.period),
    [entries, settings.period],
  );
  const summary = useMemo(() => computePeriodSummary(periodEntries), [periodEntries]);
  const yearTotals = useMemo(() => computeYearTotals(entries), [entries]);
  const monthly8 = useMemo(() => computeMonthlyBuckets(periodEntries, 8), [periodEntries]);

  const animTotal = useCountUp(summary.totalHours, 620);
  const animProj = useCountUp(summary.projectHours, 580);
  const animImpr = useCountUp(summary.improvementsHours, 580);
  const animTrain = useCountUp(summary.trainingHours, 580);
  const animApps = useCountUp(summary.uniqueAppsCount, 540);

  // Latest month breakdown for Monthly Hours Goal bar (4 colors!)
  const latestMonthEntries = useMemo(
    () => periodEntries.filter((e) => e.day.startsWith(summary.latestMonthKey)),
    [periodEntries, summary.latestMonthKey],
  );
  const latestMonthGoal = useMemo(() => {
    let proj = 0;
    let imp = 0;
    let train = 0;
    let other = 0;
    for (const e of latestMonthEntries) {
      if (e.category === 'Proyecto') proj += e.hours;
      else if (e.category === 'Mejoras') imp += e.hours;
      else if (e.category === 'Capacitación') train += e.hours;
      else other += e.hours;
    }
    const total = Math.round((proj + imp + train + other) * 10) / 10;
    return { proj, imp, train, other, total };
  }, [latestMonthEntries]);

  const goalBase = Math.max(1, settings.monthlyTargetHours);
  const goalSegments = [
    { key: translateCategory('Proyecto', lang), hours: latestMonthGoal.proj, color: 'var(--accent-1)' },
    { key: translateCategory('Mejoras', lang), hours: latestMonthGoal.imp, color: 'var(--accent-2)' },
    { key: translateCategory('Capacitación', lang), hours: latestMonthGoal.train, color: 'var(--accent-3)' },
    { key: lang === 'es' ? 'Otros / Admin' : 'Other / Admin', hours: latestMonthGoal.other, color: 'var(--accent-4)' },
  ];

  const recentRows = useMemo(() => {
    const q = activityQuery.trim().toLowerCase();
    return periodEntries
      .filter((e) => {
        if (catFilter !== 'All' && e.category !== catFilter) return false;
        if (!q) return true;
        return (
          e.activity.toLowerCase().includes(q) ||
          e.app.toLowerCase().includes(q) ||
          e.dependency.toLowerCase().includes(q) ||
          e.day.includes(q)
        );
      })
      .slice(0, 5);
  }, [periodEntries, activityQuery, catFilter]);

  const greeting = getDynamicGreeting(lang, profile.displayName, now);
  const pctOf = (h: number) => (summary.totalHours > 0 ? Math.round((h / summary.totalHours) * 100) : 0);

  return (
    <div className="ov-stack">
      <div className="page-header enter-group" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title" data-testid="overview-greeting">
            {greeting}
          </h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      {/* Row 1: Hours Hero + 4-Color 2x2 Mosaic + Stacked Monthly Chart */}
      <div className="ov-row-1 enter-group enter-delay-1">
        {/* Card 1: Total Logged Hours & Year Selector */}
        <section className="card" aria-label={t.totalHours}>
          <div className="balance-top">
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--fg-secondary)' }}>{t.totalHours}</span>
            <label className="balance-currency-select">
              <Calendar size={13} style={{ color: 'var(--accent-1)' }} />
              <select
                aria-label={t.totalHours}
                value={settings.period}
                onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="all">{t.allYears}</option>
              </select>
              <ChevronDown size={12} aria-hidden="true" />
            </label>
          </div>

          <div className="balance-amount tabular" data-testid="overview-total-hours">
            {formatHours(animTotal)}
          </div>

          <div className="balance-delta">
            <span className="badge badge-success" style={{ padding: '2px 7px' }}>
              {summary.productivePct}%
            </span>
            <span>
              {t.productiveShare} · {summary.entryCount} {t.totalRecords}
            </span>
          </div>

          <div className="balance-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => shell.openLogModal({ mode: 'log' })}
            >
              <Plus size={14} /> {t.logActivity}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => shell.openLogModal({ mode: 'import' })}
            >
              <Upload size={14} /> {t.importCsv}
            </button>
          </div>

          <div className="wallets-box">
            <div className="wallets-head">
              <span>
                <strong>{t.yearsLabel}</strong>{' '}
                <span style={{ color: 'var(--fg-muted)' }}>| {entries.length} {t.totalRecords}</span>
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: '2px 6px', fontSize: 10.5 }}
                onClick={() => setShowCatsInMini((v) => !v)}
              >
                {showCatsInMini ? t.viewYears : t.viewCategories}
              </button>
            </div>

            {showCatsInMini ? (
              <div className="wallets-strip">
                {[
                  { code: translateCategory('Proyecto', lang), hrs: summary.projectHours, st: `${pctOf(summary.projectHours)}%` },
                  { code: translateCategory('Mejoras', lang), hrs: summary.improvementsHours, st: `${pctOf(summary.improvementsHours)}%` },
                  { code: translateCategory('Capacitación', lang), hrs: summary.trainingHours, st: `${pctOf(summary.trainingHours)}%` },
                ].map((c) => (
                  <div key={c.code} className="wallet-mini">
                    <div className="wallet-mini-code">{c.code}</div>
                    <div className="wallet-mini-bal tabular">{formatHours(c.hrs, 0)}</div>
                    <div className="wallet-mini-status" style={{ color: 'var(--accent-1)' }}>{c.st}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="wallets-strip">
                {yearTotals.map((y) => {
                  const selected = settings.period === y.year;
                  return (
                    <button
                      key={y.year}
                      type="button"
                      className="wallet-mini"
                      onClick={() => setPeriod(selected ? 'all' : y.year)}
                      style={{
                        textAlign: 'left',
                        borderColor: selected ? 'var(--accent-1)' : undefined,
                      }}
                    >
                      <div className="wallet-mini-head">
                        <span className="wallet-mini-code">
                          <Clock size={12} style={{ color: selected ? 'var(--accent-1)' : 'var(--fg-muted)' }} />
                          {y.year}
                        </span>
                      </div>
                      <div className="wallet-mini-bal tabular">{formatHours(y.hours, 0)}</div>
                      <div className="wallet-mini-limit tabular">{y.count} {t.totalRecords}</div>
                      <div className="wallet-mini-status" style={{ color: y.year === '2026' ? 'var(--status-success)' : 'var(--fg-muted)' }}>
                        {y.year === '2026' ? t.active : t.closed}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Card 2: 2x2 Four-Color Stat Mosaic */}
        <section className="card stat-mosaic-card" aria-label="KPIs">
          {/* Index 1: Project Hours (Accent 1 Hero Gradient) */}
          <div className="stat-tile is-hero">
            <div className="stat-tile-head">
              <span className="stat-tile-label">{t.tileProjects}</span>
              <span className="stat-tile-icon" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                <FolderKanban size={14} />
              </span>
            </div>
            <div className="stat-tile-val tabular">{formatHours(animProj, 0)}</div>
            <div className="stat-tile-foot">
              <span className="badge" style={{ background: 'rgba(255,255,255,0.22)', color: '#fff', padding: '2px 7px' }}>
                {pctOf(summary.projectHours)}%
              </span>
              <span>{t.ofTotal}</span>
            </div>
          </div>

          {/* Index 2: Improvements (Accent 2) */}
          <div className="stat-tile">
            <div className="stat-tile-head">
              <span className="stat-tile-label">{t.tileImprovements}</span>
              <span className="stat-tile-icon" style={{ background: 'var(--accent-2-tint)', color: 'var(--accent-2)' }}>
                <Sparkles size={14} />
              </span>
            </div>
            <div className="stat-tile-val tabular">{formatHours(animImpr, 0)}</div>
            <div className="stat-tile-foot">
              <span className="badge badge-info" style={{ padding: '2px 7px' }}>
                {pctOf(summary.improvementsHours)}%
              </span>
              <span>{t.ofTotal}</span>
            </div>
          </div>

          {/* Index 3: Training (Accent 3) */}
          <div className="stat-tile">
            <div className="stat-tile-head">
              <span className="stat-tile-label">{t.tileTraining}</span>
              <span className="stat-tile-icon" style={{ background: 'var(--accent-3-tint)', color: 'var(--accent-3)' }}>
                <BookOpen size={14} />
              </span>
            </div>
            <div className="stat-tile-val tabular">{formatHours(animTrain, 0)}</div>
            <div className="stat-tile-foot">
              <span className="badge badge-success" style={{ padding: '2px 7px' }}>
                {pctOf(summary.trainingHours)}%
              </span>
              <span>{t.ofTotal}</span>
            </div>
          </div>

          {/* Index 4: Active Apps (Accent 4) */}
          <div className="stat-tile">
            <div className="stat-tile-head">
              <span className="stat-tile-label">{t.tileApps}</span>
              <span className="stat-tile-icon" style={{ background: 'var(--accent-4-tint)', color: 'var(--accent-4)' }}>
                <Layers size={14} />
              </span>
            </div>
            <div className="stat-tile-val tabular">{Math.round(animApps)}</div>
            <div className="stat-tile-foot">
              <span className="badge badge-success" style={{ padding: '2px 7px' }}>
                {summary.uniqueDays}d
              </span>
              <span>{t.appsWithHours}</span>
            </div>
          </div>
        </section>

        {/* Card 3: Productive vs Admin Stacked Chart */}
        <section className="card" aria-label={t.hoursChartTitle}>
          <h2 className="ov-card-title">{t.hoursChartTitle}</h2>
          <p className="ov-card-sub" style={{ marginBottom: 12 }}>
            {t.hoursChartSub}
          </p>
          <div className="subcard" style={{ padding: '12px 12px 8px' }}>
            <ProductiveHoursChart buckets={monthly8} lang={lang} />
          </div>
        </section>
      </div>

      {/* Row 2: Monthly Hours Goal + Recent Activities */}
      <div className="ov-row-2 enter-group enter-delay-2">
        <section className="card" aria-label={t.monthlyGoalTitle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.monthlyGoalTitle}</h2>
            <span className="badge badge-neutral tabular">{summary.latestMonthKey}</span>
          </div>

          <div
            className="hatched-track"
            role="progressbar"
            aria-label={t.monthlyGoalTitle}
            aria-valuenow={Math.min(100, Math.round((latestMonthGoal.total / goalBase) * 100))}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {goalSegments.map((seg) => (
              <div
                key={seg.key}
                title={`${seg.key}: ${formatHours(seg.hours)}`}
                style={{
                  width: `${Math.min(100, (seg.hours / goalBase) * 100)}%`,
                  height: '100%',
                  background: seg.color,
                  transition: 'width 320ms var(--ease-out-expo)',
                }}
              />
            ))}
          </div>

          <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10, fontSize: 12.5 }}>
            <span>
              <strong>{formatHours(latestMonthGoal.total)}</strong>{' '}
              <span style={{ color: 'var(--fg-muted)', fontSize: 11.5 }}>{t.loggedOutOf}</span>
            </span>
            <strong>{formatHours(settings.monthlyTargetHours, 0)}</strong>
          </div>

          <div className="spending-legend">
            {goalSegments.map((seg) => (
              <span key={seg.key} className="spending-legend-item">
                <span className="spending-legend-dot" style={{ background: seg.color }} />
                {seg.key}
              </span>
            ))}
          </div>
        </section>

        <section className="card" aria-label={t.recentTitle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <h2 className="ov-card-title">{t.recentTitle}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)' }} />
                <input
                  type="search"
                  className="input"
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  value={activityQuery}
                  onChange={(e) => setActivityQuery(e.target.value)}
                  style={{ paddingLeft: 32, height: 34, borderRadius: 999, width: 175 }}
                />
              </div>
              <button type="button" className="btn btn-secondary btn-sm" style={{ height: 34 }} onClick={() => setFilterOpen((v) => !v)}>
                {t.filter} <Filter size={13} />
              </button>
              {filterOpen && (
                <div className="popover-card" style={{ right: 0, top: 40, width: 175, padding: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {['All', 'Proyecto', 'Mejoras', 'Capacitación', 'Administrativo', 'Asesoría'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`btn btn-sm ${catFilter === c ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => {
                        setCatFilter(c);
                        setFilterOpen(false);
                      }}
                    >
                      {c === 'All' ? t.all : translateCategory(c, lang)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table ov-recent-table">
              <thead>
                <tr>
                  <th>{t.colDay}</th>
                  <th>{t.colActivity}</th>
                  <th>{t.colApp}</th>
                  <th>{t.colCategory}</th>
                  <th>{t.colHours}</th>
                  <th aria-label="More" />
                </tr>
              </thead>
              <tbody>
                {recentRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--fg-muted)', padding: 20 }}>
                      {t.noActivities}
                    </td>
                  </tr>
                ) : (
                  recentRows.map((entry) => (
                    <tr key={entry.id}>
                      <td className="tabular" style={{ fontWeight: 500 }}>{entry.day}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: 220 }}>
                          <CategoryIconBadge category={entry.category} />
                          <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }} title={entry.activity}>
                            {entry.activity}
                          </span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--fg-secondary)', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {translateAppOrDep(entry.app, lang)}
                      </td>
                      <td>
                        <span className="badge badge-neutral" style={{ fontSize: 10.5 }}>
                          {translateCategory(entry.category, lang)}
                        </span>
                      </td>
                      <td className="tabular" style={{ fontWeight: 700 }}>
                        {formatHours(entry.hours)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          aria-label={t.colActivity}
                          onClick={() => navigate(`/schedule?day=${entry.day}`)}
                        >
                          <MoreHorizontal size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Below the fold: 5 Project & Department Analytics Widgets */}
      <div className="enter-group enter-delay-3">
        <ProjectAnalyticsSection entries={periodEntries} />
      </div>
    </div>
  );
}
