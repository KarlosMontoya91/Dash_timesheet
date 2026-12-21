import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import {
  DICT,
  MONTHS_FULL,
  MONTHS_SHORT,
  WEEKDAYS_SHORT,
  formatHours,
  translateActivityType,
  translateAppOrDep,
  translateCategory,
} from '@/i18n/translations';
import { CategoryIconBadge } from '@/components/ActivityBadges';

const CATS = ['Proyecto', 'Mejoras', 'Capacitación', 'Administrativo', 'Asesoría'];

function catColors(cat: string): { bg: string; fg: string } {
  switch (cat) {
    case 'Proyecto': return { bg: 'var(--accent-1-tint)', fg: 'var(--accent-1)' };
    case 'Mejoras': return { bg: 'var(--accent-2-tint)', fg: 'var(--accent-2)' };
    case 'Capacitación': return { bg: 'var(--accent-3-tint)', fg: 'var(--accent-3)' };
    case 'Asesoría': return { bg: 'var(--accent-4-tint)', fg: 'var(--accent-4)' };
    default: return { bg: 'var(--bg-bar-track)', fg: 'var(--fg-secondary)' };
  }
}

export function SchedulePage() {
  const [searchParams] = useSearchParams();
  const entries = useTimesheetStore((s) => s.entries);
  const lang = useTimesheetStore((s) => s.settings.lang);
  const weekStartsOn = useTimesheetStore((s) => s.settings.weekStartsOn);
  const logEntry = useTimesheetStore((s) => s.logEntry);
  const t = DICT[lang].schedule;

  const latestDay = entries[0]?.day ?? '2026-12-18';
  const paramDay = searchParams.get('day');
  const initialDay = paramDay && /^\d{4}-\d{2}-\d{2}$/.test(paramDay) ? paramDay : latestDay;

  const [year, setYear] = useState(Number(initialDay.slice(0, 4)));
  const [month, setMonth] = useState(Number(initialDay.slice(5, 7)) - 1);
  const [selectedDate, setSelectedDate] = useState(initialDay);

  const [desc, setDesc] = useState('');
  const [hoursStr, setHoursStr] = useState('2');
  const [category, setCategory] = useState('Proyecto');
  const [app, setApp] = useState('Vía - Sistema de Diseño');

  useEffect(() => {
    if (paramDay && /^\d{4}-\d{2}-\d{2}$/.test(paramDay)) {
      setSelectedDate(paramDay);
      setYear(Number(paramDay.slice(0, 4)));
      setMonth(Number(paramDay.slice(5, 7)) - 1);
    }
  }, [paramDay]);

  const entriesByDate = useMemo(() => {
    const map = new Map<string, typeof entries>();
    for (const e of entries) {
      const list = map.get(e.day) ?? [];
      list.push(e);
      map.set(e.day, list);
    }
    return map;
  }, [entries]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startWeekday = firstDay.getDay();
    const leading = weekStartsOn === 'Monday' ? (startWeekday + 6) % 7 : startWeekday;
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells: Array<{ dateStr: string; day: number; inMonth: boolean }> = [];
    for (let i = leading - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const prevDate = new Date(year, month - 1, d);
      cells.push({
        dateStr: `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        day: d,
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        dateStr: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        day: d,
        inMonth: true,
      });
    }
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= trailing; d++) {
      const nextDate = new Date(year, month + 1, d);
      cells.push({
        dateStr: `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        day: d,
        inMonth: false,
      });
    }
    return cells;
  }, [year, month, weekStartsOn]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthTotalHours = useMemo(
    () =>
      Math.round(
        entries
          .filter((e) => e.day.startsWith(monthPrefix))
          .reduce((sum, e) => sum + e.hours, 0) * 10,
      ) / 10,
    [entries, monthPrefix],
  );

  const selectedDayItems = entriesByDate.get(selectedDate) ?? [];
  const selectedDayTotal = Math.round(selectedDayItems.reduce((s, e) => s + e.hours, 0) * 10) / 10;

  // 5 most recent active days for quick jump
  const recentDays = useMemo(() => {
    const uniq: Array<{ day: string; hours: number; count: number }> = [];
    const seen = new Set<string>();
    for (const e of entries) {
      if (seen.has(e.day)) continue;
      seen.add(e.day);
      const list = entriesByDate.get(e.day) ?? [];
      uniq.push({
        day: e.day,
        hours: Math.round(list.reduce((s, x) => s + x.hours, 0) * 10) / 10,
        count: list.length,
      });
      if (uniq.length >= 5) break;
    }
    return uniq;
  }, [entries, entriesByDate]);

  const weekdays =
    weekStartsOn === 'Monday' ? WEEKDAYS_SHORT[lang].monday : WEEKDAYS_SHORT[lang].sunday;

  const monthTitle = `${MONTHS_FULL[lang][month]} ${year}`;
  const selMonthIdx = Math.max(0, Math.min(11, Number(selectedDate.slice(5, 7)) - 1));
  const selDayNum = Number(selectedDate.slice(8, 10));
  const selDisplay = `${selDayNum} ${MONTHS_SHORT[lang][selMonthIdx]} ${selectedDate.slice(0, 4)}`;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const hrs = Number(hoursStr);
    if (!desc.trim() || !Number.isFinite(hrs) || hrs <= 0) return;
    logEntry({
      day: selectedDate,
      category,
      activityType: category === 'Capacitación' ? 'Recibir curso' : 'Construcción',
      dependency: 'Secretaría de Administración',
      app,
      activity: desc,
      hours: hrs,
    });
    setDesc('');
  };

  const realToday = new Date();
  const realTodayStr = `${realToday.getFullYear()}-${String(realToday.getMonth() + 1).padStart(2, '0')}-${String(realToday.getDate()).padStart(2, '0')}`;

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      <div
        className="enter-group enter-delay-1"
        style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(275px, 1fr)', gap: 16, alignItems: 'start' }}
      >
        <section className="card" aria-label={monthTitle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="ov-card-title">{monthTitle}</h2>
              <div style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 2 }} className="tabular">
                {t.monthHours}: <strong style={{ color: 'var(--accent-1)' }}>{formatHours(monthTotalHours)}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setYear(Number(latestDay.slice(0, 4)));
                  setMonth(Number(latestDay.slice(5, 7)) - 1);
                  setSelectedDate(latestDay);
                }}
              >
                {t.today}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setYear(realToday.getFullYear());
                  setMonth(realToday.getMonth());
                  setSelectedDate(realTodayStr);
                }}
              >
                {t.realToday}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Prev"
                onClick={() => (month === 0 ? (setYear((y) => y - 1), setMonth(11)) : setMonth((m) => m - 1))}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label="Next"
                onClick={() => (month === 11 ? (setYear((y) => y + 1), setMonth(0)) : setMonth((m) => m + 1))}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, marginBottom: 6 }}>
            {weekdays.map((wd) => (
              <div key={wd} style={{ textAlign: 'center', fontSize: 11.5, color: 'var(--fg-muted)', fontWeight: 600 }}>
                {wd}
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6 }}>
            {calendarCells.map((cell) => {
              const items = entriesByDate.get(cell.dateStr) ?? [];
              const dayHrs = Math.round(items.reduce((s, x) => s + x.hours, 0) * 10) / 10;
              const isSelected = cell.dateStr === selectedDate;
              const isLatest = cell.dateStr === latestDay;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  style={{
                    minHeight: 76,
                    padding: 6,
                    borderRadius: 12,
                    border: isSelected ? '1.5px solid var(--fg-primary)' : '1px solid var(--border-subtle)',
                    background: cell.inMonth ? 'var(--bg-inset)' : 'transparent',
                    opacity: cell.inMonth ? 1 : 0.4,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 3,
                    textAlign: 'left',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      className="tabular"
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        width: 21,
                        height: 21,
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isLatest ? 'var(--accent-1)' : 'transparent',
                        color: isLatest ? '#ffffff' : 'var(--fg-primary)',
                      }}
                    >
                      {cell.day}
                    </span>
                    {dayHrs > 0 && (
                      <span className="tabular" style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--accent-1)' }}>
                        {dayHrs}h
                      </span>
                    )}
                  </div>
                  {items.slice(0, 2).map((ev) => {
                    const st = catColors(ev.category);
                    return (
                      <span
                        key={ev.id}
                        style={{
                          width: '100%',
                          fontSize: 9.5,
                          fontWeight: 600,
                          padding: '2px 4px',
                          borderRadius: 5,
                          background: st.bg,
                          color: st.fg,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {ev.activity}
                      </span>
                    );
                  })}
                  {items.length > 2 && (
                    <span style={{ fontSize: 9, color: 'var(--fg-muted)' }}>+{items.length - 2}</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Day Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" aria-label={selDisplay}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <h2 className="ov-card-title">{selDisplay}</h2>
                <p className="ov-card-sub tabular">
                  {selectedDayItems.length} {t.itemsLogged} · <strong>{formatHours(selectedDayTotal)}</strong>
                </p>
              </div>
              {selectedDate === latestDay && (
                <span className="badge" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)' }}>
                  {t.today}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14, maxHeight: 230, overflowY: 'auto' }}>
              {selectedDayItems.length === 0 ? (
                <div className="subcard" style={{ padding: 14, fontSize: 12, color: 'var(--fg-muted)', textAlign: 'center' }}>
                  {t.noItemsDay}
                </div>
              ) : (
                selectedDayItems.map((ev) => (
                  <div key={ev.id} className="subcard" style={{ padding: 10, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9, minWidth: 0 }}>
                      <CategoryIconBadge category={ev.category} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.3 }}>{ev.activity}</div>
                        <div style={{ fontSize: 11, color: 'var(--fg-muted)', marginTop: 2 }}>
                          {translateCategory(ev.category, lang)} · {translateActivityType(ev.activityType, lang)}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--fg-subtle)' }}>
                          {translateAppOrDep(ev.app, lang)}
                        </div>
                      </div>
                    </div>
                    <strong className="tabular" style={{ fontSize: 12.5, color: 'var(--accent-1)', whiteSpace: 'nowrap' }}>
                      {formatHours(ev.hours)}
                    </strong>
                  </div>
                ))
              )}
            </div>

            {/* Quick Add Form on Selected Date */}
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                className="input"
                placeholder={t.addPlaceholder}
                aria-label={t.addPlaceholder}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  className="input tabular"
                  placeholder={t.hoursPlaceholder}
                  value={hoursStr}
                  onChange={(e) => setHoursStr(e.target.value)}
                  required
                />
                <select className="select" value={app} onChange={(e) => setApp(e.target.value)}>
                  <option value="Vía - Sistema de Diseño">Vía - Sistema de Diseño</option>
                  <option value="SupplyHub 2.0">SupplyHub 2.0</option>
                  <option value="Convenio Marco">Convenio Marco</option>
                  <option value="SECTUR">SECTUR</option>
                  <option value="No Aplica">{lang === 'es' ? 'General' : 'General'}</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {CATS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '4px 9px', fontSize: 11 }}
                    onClick={() => setCategory(c)}
                  >
                    {translateCategory(c, lang)}
                  </button>
                ))}
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <Plus size={14} /> {t.addToDay} {selDayNum} {MONTHS_SHORT[lang][selMonthIdx]}
              </button>
            </form>
          </section>

          <section className="card" aria-label={t.upcomingTitle}>
            <h2 className="ov-card-title" style={{ marginBottom: 10 }}>{t.upcomingTitle}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {recentDays.map((rd) => (
                <button
                  key={rd.day}
                  type="button"
                  className="subcard"
                  onClick={() => {
                    setSelectedDate(rd.day);
                    setYear(Number(rd.day.slice(0, 4)));
                    setMonth(Number(rd.day.slice(5, 7)) - 1);
                  }}
                  style={{ padding: '8px 11px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', textAlign: 'left' }}
                >
                  <span className="tabular" style={{ fontWeight: 600, fontSize: 12.5 }}>
                    {rd.day} <span style={{ fontWeight: 400, color: 'var(--fg-muted)' }}>({rd.count})</span>
                  </span>
                  <strong className="tabular" style={{ color: 'var(--accent-1)', fontSize: 12.5 }}>
                    {formatHours(rd.hours)}
                  </strong>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
