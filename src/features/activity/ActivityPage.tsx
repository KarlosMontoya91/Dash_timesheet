import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import {
  DICT,
  formatHours,
  translateActivityType,
  translateAppOrDep,
  translateCategory,
} from '@/i18n/translations';
import { computePeriodSummary } from '@/domain/timesheet';
import { serializeTimesheetCsv } from '@/domain/csvParser';
import { CategoryIconBadge } from '@/components/ActivityBadges';
import type { ShellOutletContext } from '@/components/Shell';

const PAGE_SIZE = 20;

export function ActivityPage({ shell }: { shell: ShellOutletContext }) {
  const [searchParams] = useSearchParams();
  const entries = useTimesheetStore((s) => s.entries);
  const lang = useTimesheetStore((s) => s.settings.lang);
  const profile = useTimesheetStore((s) => s.profile);
  const deleteEntry = useTimesheetStore((s) => s.deleteEntry);
  const t = DICT[lang].activity;

  const [catTab, setCatTab] = useState<string>(searchParams.get('cat') ?? 'All');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [query, setQuery] = useState<string>(searchParams.get('q') ?? '');
  const [sortBy, setSortBy] = useState<'day' | 'hours'>('day');
  const [page, setPage] = useState(0);

  const summary = useMemo(() => computePeriodSummary(entries), [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = entries.filter((e) => {
      if (catTab !== 'All' && e.category !== catTab) return false;
      if (yearFilter !== 'all' && !e.day.startsWith(yearFilter)) return false;
      if (!q) return true;
      return (
        e.activity.toLowerCase().includes(q) ||
        e.app.toLowerCase().includes(q) ||
        e.dependency.toLowerCase().includes(q) ||
        e.activityType.toLowerCase().includes(q) ||
        e.day.includes(q)
      );
    });
    return [...list].sort((a, b) => (sortBy === 'hours' ? b.hours - a.hours : b.day.localeCompare(a.day)));
  }, [entries, catTab, yearFilter, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const handleExport = () => {
    const csv = serializeTimesheetCsv(filtered, profile.fullName);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Timesheet_${profile.displayName.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={() => shell.openLogModal({ mode: 'import' })}>
            <Upload size={14} /> {DICT[lang].overview.importCsv}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => shell.openLogModal({ mode: 'log' })}>
            <Plus size={14} /> {DICT[lang].overview.logActivity}
          </button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="deals-kpis enter-group enter-delay-1">
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--bg-inset)', color: 'var(--fg-secondary)' }}><FileText size={14} /></span>
            {t.kpiEntries}
          </div>
          <div className="deals-kpi-val tabular">{summary.entryCount.toLocaleString('en-US')}</div>
          <div className="deals-kpi-sub tabular">{summary.uniqueDays} {DICT[lang].overview.workdays.toLowerCase()}</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)' }}><Clock size={14} /></span>
            {t.kpiHours}
          </div>
          <div className="deals-kpi-val tabular">{formatHours(summary.totalHours)}</div>
          <div className="deals-kpi-sub">2024–2026</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--status-success-bg)', color: 'var(--status-success)' }}><Sparkles size={14} /></span>
            {t.kpiProductive}
          </div>
          <div className="deals-kpi-val tabular">{formatHours(summary.productiveHours)}</div>
          <div className="deals-kpi-sub tabular">{summary.productivePct}%</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head">
            <span className="deals-kpi-icon" style={{ background: 'var(--accent-2-tint)', color: 'var(--accent-2)' }}><CheckCircle2 size={14} /></span>
            {t.kpiPunctuality}
          </div>
          <div className="deals-kpi-val tabular">{summary.sameDayRatePct}%</div>
          <div className="deals-kpi-sub">{lang === 'es' ? 'Día = elaboración' : 'Same day logged'}</div>
        </div>
      </div>

      {/* Table + Live Feed */}
      <div
        className="enter-group enter-delay-2"
        style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2.2fr) minmax(240px, 1fr)', gap: 16, alignItems: 'start' }}
      >
        <section className="card" aria-label={t.title}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['All', 'Proyecto', 'Mejoras', 'Capacitación', 'Administrativo', 'Asesoría'].map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`btn btn-sm ${catTab === c ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setCatTab(c);
                    setPage(0);
                  }}
                >
                  {c === 'All' ? DICT[lang].overview.all : translateCategory(c, lang)}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                className="select"
                aria-label="Year filter"
                value={yearFilter}
                onChange={(e) => {
                  setYearFilter(e.target.value);
                  setPage(0);
                }}
                style={{ width: 92, height: 34, padding: '4px 10px', borderRadius: 999 }}
              >
                <option value="all">{DICT[lang].overview.allYears}</option>
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>

              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)' }} />
                <input
                  type="search"
                  className="input"
                  placeholder={DICT[lang].overview.searchPlaceholder}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(0);
                  }}
                  style={{ paddingLeft: 32, height: 34, borderRadius: 999, width: 170 }}
                />
              </div>

              <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
                {t.exportCsv} <Download size={13} />
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ padding: 0 }} onClick={() => setSortBy('day')}>
                      {DICT[lang].overview.colDay} {sortBy === 'day' ? '↓' : ''}
                    </button>
                  </th>
                  <th>{DICT[lang].overview.colActivity}</th>
                  <th>{DICT[lang].overview.colApp}</th>
                  <th>{DICT[lang].overview.colCategory}</th>
                  <th>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ padding: 0 }} onClick={() => setSortBy('hours')}>
                      {DICT[lang].overview.colHours} {sortBy === 'hours' ? '↓' : ''}
                    </button>
                  </th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((entry) => (
                  <tr key={entry.id}>
                    <td className="tabular" style={{ whiteSpace: 'nowrap', fontWeight: 500 }}>{entry.day}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <CategoryIconBadge category={entry.category} />
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 12.5 }}>{entry.activity}</div>
                          <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>
                            {translateActivityType(entry.activityType, lang)} · {translateAppOrDep(entry.dependency, lang)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12 }}>{translateAppOrDep(entry.app, lang)}</td>
                    <td>
                      <span className="badge badge-neutral" style={{ fontSize: 10.5 }}>
                        {translateCategory(entry.category, lang)}
                      </span>
                    </td>
                    <td className="tabular" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {formatHours(entry.hours)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        aria-label={t.deleteRow}
                        onClick={() => deleteEntry(entry.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 12, color: 'var(--fg-muted)' }}>
            <span className="tabular">
              {t.showing} {filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1}–{Math.min(filtered.length, (safePage + 1) * PAGE_SIZE)} {t.of} {filtered.length}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn btn-secondary btn-sm" disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                {t.prev}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" disabled={safePage >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>
                {t.next}
              </button>
            </div>
          </div>
        </section>

        {/* Live Feed */}
        <aside className="card" aria-label={t.liveFeed}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.liveFeed}</h2>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 600, color: 'var(--status-success)' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--status-success)' }} />
              {t.liveBadge}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {entries.slice(0, 9).map((e) => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 9 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <CategoryIconBadge category={e.category} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {e.activity}
                    </div>
                    <div className="tabular" style={{ fontSize: 11, color: 'var(--fg-muted)' }}>
                      {e.day} · {translateCategory(e.category, lang)}
                    </div>
                  </div>
                </div>
                <strong className="tabular" style={{ fontSize: 12.5, color: 'var(--accent-1)', whiteSpace: 'nowrap' }}>
                  +{formatHours(e.hours)}
                </strong>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
