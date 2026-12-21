import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedState } from '@/fixtures/seedData';
import { computePeriodSummary, filterEntriesByPeriod } from '@/domain/timesheet';
import { parseTimesheetCsv, serializeTimesheetCsv } from '@/domain/csvParser';
import { getDynamicGreeting, translateCategory } from '@/i18n/translations';
import { useTimesheetStore } from '@/store/useTimesheetStore';

describe('Spectra Timesheet — Real CSV Dataset & Bilingual Engine', () => {
  beforeEach(() => {
    localStorage.clear();
    useTimesheetStore.setState(createSeedState());
  });

  it('hydrates all 1,971 real CSV records totaling 6,260.0 hours with Spanish default', () => {
    const state = useTimesheetStore.getState();
    expect(state.settings.lang).toBe('es');
    expect(state.profile.displayName).toBe('Karlos Montoya');
    expect(state.entries.length).toBe(1971);

    const allSummary = computePeriodSummary(state.entries);
    expect(allSummary.totalHours).toBe(6260);
    expect(allSummary.uniqueDays).toBe(770);

    const s2026 = computePeriodSummary(filterEntriesByPeriod(state.entries, '2026'));
    expect(s2026.totalHours).toBe(2017);
  });

  it('computes dynamic time-of-day greetings in Spanish and English', () => {
    expect(getDynamicGreeting('es', 'Karlos Montoya', new Date('2026-12-21T09:15:00'))).toBe('Buenos días, Karlos Montoya');
    expect(getDynamicGreeting('es', 'Karlos Montoya', new Date('2026-12-21T13:45:00'))).toBe('Buenas tardes, Karlos Montoya');
    expect(getDynamicGreeting('es', 'Karlos Montoya', new Date('2026-12-21T21:10:00'))).toBe('Buenas noches, Karlos Montoya');
    expect(getDynamicGreeting('en', 'Karlos Montoya', new Date('2026-12-21T13:45:00'))).toBe('Good afternoon, Karlos Montoya');
    expect(translateCategory('Proyecto', 'en')).toBe('Project');
    expect(translateCategory('Capacitación', 'es')).toBe('Capacitación');
  });

  it('logs new activities and round-trips official CSV serialization/parsing', () => {
    const s0 = useTimesheetStore.getState();
    s0.logEntry({
      day: '2026-12-21',
      category: 'Proyecto',
      activityType: 'Construcción',
      dependency: 'Secretaría de Administración',
      app: 'Vía - Sistema de Diseño',
      activity: 'Despliegue Dashboard Timesheet',
      hours: 4,
    });

    const s1 = useTimesheetStore.getState();
    expect(s1.entries.length).toBe(1972);
    expect(computePeriodSummary(s1.entries).totalHours).toBe(6264);

    const csv = serializeTimesheetCsv(s1.entries.slice(0, 5), s1.profile.fullName);
    const parsed = parseTimesheetCsv(csv);
    expect(parsed.length).toBe(5);
    expect(parsed[0].activity).toBe('Despliegue Dashboard Timesheet');
    expect(parsed[0].hours).toBe(4);
  });

  it('moves a Board deliverable to Done and creates a single linked draft sheet', () => {
    const s0 = useTimesheetStore.getState();
    const cutsBefore = s0.cuts.length;
    const res = s0.moveDeliverableStage('del-7', 'done');
    expect(res.linkedCutId).toBeDefined();

    const s1 = useTimesheetStore.getState();
    expect(s1.cuts.length).toBe(cutsBefore + 1);
    // Moving back and done again reuses existing cut without duplicate
    s1.moveDeliverableStage('del-7', 'testing');
    useTimesheetStore.getState().moveDeliverableStage('del-7', 'done');
    expect(useTimesheetStore.getState().cuts.length).toBe(cutsBefore + 1);
  });
});
