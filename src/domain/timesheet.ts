import type { PeriodFilter, TimesheetEntry, WorkGoal } from './types';

export const PRODUCTIVE_CATEGORIES = new Set([
  'Proyecto',
  'Mejoras',
  'Capacitación',
  'Asesoría',
  'Soporte',
  'Nvos. Requerimientos',
  'Prueba de Concepto',
  'Anteproyecto',
  'Infraestructura',
]);

export function filterEntriesByPeriod(entries: TimesheetEntry[], period: PeriodFilter): TimesheetEntry[] {
  if (period === 'all') return entries;
  return entries.filter((e) => e.day.startsWith(period));
}

export interface PeriodSummary {
  totalHours: number;
  productiveHours: number;
  adminHours: number;
  productivePct: number;
  projectHours: number;
  improvementsHours: number;
  trainingHours: number;
  advisoryHours: number;
  uniqueDays: number;
  avgHoursPerDay: number;
  uniqueAppsCount: number;
  entryCount: number;
  sameDayRatePct: number;
  latestDay: string;
  latestMonthKey: string; // YYYY-MM
}

export function computePeriodSummary(entries: TimesheetEntry[]): PeriodSummary {
  let totalHours = 0;
  let productiveHours = 0;
  let adminHours = 0;
  let projectHours = 0;
  let improvementsHours = 0;
  let trainingHours = 0;
  let advisoryHours = 0;
  let sameDayCount = 0;
  const days = new Set<string>();
  const apps = new Set<string>();
  let latestDay = '2026-12-18';

  if (entries.length > 0) {
    latestDay = entries[0].day;
  }

  for (const e of entries) {
    totalHours += e.hours;
    if (e.day > latestDay) latestDay = e.day;
    days.add(e.day);
    if (e.app && e.app !== 'No Aplica') apps.add(e.app);
    if (e.day === e.createdDate) sameDayCount += 1;

    if (e.category === 'Administrativo') adminHours += e.hours;
    else productiveHours += e.hours;

    if (e.category === 'Proyecto') projectHours += e.hours;
    else if (e.category === 'Mejoras') improvementsHours += e.hours;
    else if (e.category === 'Capacitación') trainingHours += e.hours;
    else if (e.category === 'Asesoría') advisoryHours += e.hours;
  }

  const uniqueDays = days.size;
  return {
    totalHours: Math.round(totalHours * 10) / 10,
    productiveHours: Math.round(productiveHours * 10) / 10,
    adminHours: Math.round(adminHours * 10) / 10,
    productivePct: totalHours > 0 ? Math.round((productiveHours / totalHours) * 100) : 0,
    projectHours: Math.round(projectHours * 10) / 10,
    improvementsHours: Math.round(improvementsHours * 10) / 10,
    trainingHours: Math.round(trainingHours * 10) / 10,
    advisoryHours: Math.round(advisoryHours * 10) / 10,
    uniqueDays,
    avgHoursPerDay: uniqueDays > 0 ? Math.round((totalHours / uniqueDays) * 10) / 10 : 0,
    uniqueAppsCount: apps.size,
    entryCount: entries.length,
    sameDayRatePct: entries.length > 0 ? Math.round((sameDayCount / entries.length) * 100) : 0,
    latestDay,
    latestMonthKey: latestDay.slice(0, 7),
  };
}

export interface MonthlyBucket {
  monthKey: string; // YYYY-MM
  monthIndex: number; // 0..11
  year: string;
  productiveHours: number;
  adminHours: number;
  totalHours: number;
  entriesCount: number;
}

export function computeMonthlyBuckets(entries: TimesheetEntry[], limit = 8): MonthlyBucket[] {
  const map = new Map<string, MonthlyBucket>();
  for (const e of entries) {
    const mk = e.day.slice(0, 7);
    const existing = map.get(mk) ?? {
      monthKey: mk,
      monthIndex: Math.max(0, Math.min(11, Number(mk.slice(5, 7)) - 1)),
      year: mk.slice(0, 4),
      productiveHours: 0,
      adminHours: 0,
      totalHours: 0,
      entriesCount: 0,
    };
    if (e.category === 'Administrativo') existing.adminHours += e.hours;
    else existing.productiveHours += e.hours;
    existing.totalHours += e.hours;
    existing.entriesCount += 1;
    map.set(mk, existing);
  }
  return Array.from(map.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .slice(-limit)
    .map((b) => ({
      ...b,
      productiveHours: Math.round(b.productiveHours * 10) / 10,
      adminHours: Math.round(b.adminHours * 10) / 10,
      totalHours: Math.round(b.totalHours * 10) / 10,
    }));
}

export interface GroupBreakdown {
  key: string;
  hours: number;
  count: number;
  sharePct: number;
}

export function computeGroupBreakdown(
  entries: TimesheetEntry[],
  selector: (e: TimesheetEntry) => string,
  options?: { excludeNoAplica?: boolean; limit?: number },
): GroupBreakdown[] {
  const map = new Map<string, { hours: number; count: number }>();
  let total = 0;

  for (const e of entries) {
    const k = selector(e) || 'No Aplica';
    if (options?.excludeNoAplica && k === 'No Aplica') continue;
    const cur = map.get(k) ?? { hours: 0, count: 0 };
    cur.hours += e.hours;
    cur.count += 1;
    total += e.hours;
    map.set(k, cur);
  }

  const list = Array.from(map.entries())
    .map(([key, v]) => ({
      key,
      hours: Math.round(v.hours * 10) / 10,
      count: v.count,
      sharePct: total > 0 ? Math.round((v.hours / total) * 100) : 0,
    }))
    .sort((a, b) => b.hours - a.hours);

  return options?.limit ? list.slice(0, options.limit) : list;
}

export function computeYearTotals(entries: TimesheetEntry[]): Array<{ year: PeriodFilter; hours: number; count: number }> {
  const years: Array<'2026' | '2025' | '2024'> = ['2026', '2025', '2024'];
  return years.map((yr) => {
    let hours = 0;
    let count = 0;
    for (const e of entries) {
      if (e.day.startsWith(yr)) {
        hours += e.hours;
        count += 1;
      }
    }
    return { year: yr, hours: Math.round(hours * 10) / 10, count };
  });
}

export function computeGoalLoggedHours(goal: WorkGoal, entries: TimesheetEntry[]): number {
  let sum = goal.bonusHours;
  for (const e of entries) {
    if (!e.day.startsWith('2026')) continue;
    if (goal.matchApp && e.app === goal.matchApp) sum += e.hours;
    else if (goal.matchCategory && e.category === goal.matchCategory) sum += e.hours;
    else if (goal.matchType && e.activityType === goal.matchType) sum += e.hours;
  }
  return Math.round(sum * 10) / 10;
}
