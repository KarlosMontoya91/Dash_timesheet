import { useEffect, useState } from 'react';
import { Bell, Check, Database, Palette, RotateCcw, Settings, Upload, X } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, PALETTE_LABELS, type Lang } from '@/i18n/translations';
import { PALETTE_ORDER, PALETTES, type PaletteId, type ThemeMode } from '@/theme/palettes';
import { getElementCenter, runLiquidReveal } from '@/motion/liquidReveal';
import type { ShellOutletContext } from '@/components/Shell';

type TabKey = 'general' | 'notifications' | 'security' | 'appearance';

export function SettingsPage({ shell }: { shell: ShellOutletContext }) {
  const settings = useTimesheetStore((s) => s.settings);
  const notificationPrefs = useTimesheetStore((s) => s.notificationPrefs);
  const updateSettings = useTimesheetStore((s) => s.updateSettings);
  const updateNotificationPrefs = useTimesheetStore((s) => s.updateNotificationPrefs);
  const setLang = useTimesheetStore((s) => s.setLang);
  const setTheme = useTimesheetStore((s) => s.setTheme);
  const setPalette = useTimesheetStore((s) => s.setPalette);
  const resetSeedData = useTimesheetStore((s) => s.resetSeedData);

  const lang = settings.lang;
  const t = DICT[lang].settings;

  const [tab, setTab] = useState<TabKey>('general');
  const [draftDaily, setDraftDaily] = useState(String(settings.dailyTargetHours));
  const [draftMonthly, setDraftMonthly] = useState(String(settings.monthlyTargetHours));
  const [draftWeek, setDraftWeek] = useState<'Monday' | 'Sunday'>(settings.weekStartsOn);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraftDaily(String(settings.dailyTargetHours));
    setDraftMonthly(String(settings.monthlyTargetHours));
    setDraftWeek(settings.weekStartsOn);
  }, [settings.dailyTargetHours, settings.monthlyTargetHours, settings.weekStartsOn]);

  const applyTheme = (mode: ThemeMode, el: HTMLElement) => {
    if (settings.theme === mode) return;
    runLiquidReveal(
      () => {
        document.documentElement.dataset.theme = mode;
        setTheme(mode);
      },
      getElementCenter(el),
      680,
    );
  };

  const applyPalette = (pid: PaletteId, el: HTMLElement) => {
    if (settings.palette === pid) return;
    runLiquidReveal(
      () => {
        document.documentElement.dataset.palette = pid;
        setPalette(pid);
      },
      getElementCenter(el),
      760,
    );
  };

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      <div className="enter-group enter-delay-1" style={{ display: 'grid', gridTemplateColumns: 'minmax(210px, 240px) minmax(0, 1fr)', gap: 16, alignItems: 'start' }}>
        <nav className="card" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {(
            [
              { key: 'general', title: t.general, sub: t.generalSub, icon: Settings },
              { key: 'notifications', title: t.notifications, sub: t.notificationsSub, icon: Bell },
              { key: 'security', title: t.security, sub: t.securitySub, icon: Database },
              { key: 'appearance', title: t.appearance, sub: t.appearanceSub, icon: Palette },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => { setTab(item.key); setNotice(null); }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px', borderRadius: 12, border: 'none', background: active ? 'var(--bg-inset)' : 'transparent', textAlign: 'left' }}
              >
                <span style={{ width: 30, height: 30, borderRadius: 9, background: active ? 'var(--bg-pill-active)' : 'var(--bg-inset)', color: active ? 'var(--fg-pill-active)' : 'var(--fg-secondary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={15} />
                </span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{item.sub}</div>
                </div>
              </button>
            );
          })}
        </nav>

        <section className="card" style={{ padding: 22 }}>
          {notice && (
            <div role="status" className="subcard" style={{ padding: '9px 12px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
              <span>{notice}</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNotice(null)} aria-label="Dismiss"><X size={13} /></button>
            </div>
          )}

          {tab === 'general' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateSettings({
                  dailyTargetHours: Math.max(1, Number(draftDaily) || 8),
                  monthlyTargetHours: Math.max(40, Number(draftMonthly) || 168),
                  weekStartsOn: draftWeek,
                });
                setNotice(lang === 'es' ? 'Cambios guardados en toda la aplicación.' : 'Changes saved across the app.');
              }}
            >
              <h2 className="ov-card-title">{t.general}</h2>
              <p className="ov-card-sub" style={{ marginBottom: 18 }}>{t.generalSub}</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                <div>
                  <label htmlFor="st-lang" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{t.language}</label>
                  <select id="st-lang" className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
                    <option value="es">Español (Predeterminado)</option>
                    <option value="en">English (US)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="st-week" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{t.weekStarts}</label>
                  <select id="st-week" className="select" value={draftWeek} onChange={(e) => setDraftWeek(e.target.value as 'Monday' | 'Sunday')}>
                    <option value="Monday">{t.monday}</option>
                    <option value="Sunday">{t.sunday}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="st-daily" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{t.dailyTarget}</label>
                  <input id="st-daily" type="number" min="1" max="16" className="input tabular" value={draftDaily} onChange={(e) => setDraftDaily(e.target.value)} />
                </div>

                <div>
                  <label htmlFor="st-monthly" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{t.monthlyTarget}</label>
                  <input id="st-monthly" type="number" min="40" max="260" className="input tabular" value={draftMonthly} onChange={(e) => setDraftMonthly(e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
                <button type="submit" className="btn btn-primary">{t.saveChanges}</button>
              </div>
            </form>
          )}

          {tab === 'notifications' && (
            <div>
              <h2 className="ov-card-title">{t.notifications}</h2>
              <p className="ov-card-sub" style={{ marginBottom: 16 }}>{t.notificationsSub}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {(
                  [
                    { key: 'dailyReminder', es: 'Recordatorio diario de captura', en: 'Daily logging reminder' },
                    { key: 'weeklySummary', es: 'Resumen semanal de horas', en: 'Weekly hours digest' },
                    { key: 'deliverableUpdates', es: 'Avisos al entregar en Tablero', en: 'Board deliverable alerts' },
                    { key: 'goalAlerts', es: 'Alertas de metas cumplidas', en: 'Goal completion alerts' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{lang === 'es' ? item.es : item.en}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notificationPrefs[item.key]}
                      className="switch"
                      onClick={() => updateNotificationPrefs({ [item.key]: !notificationPrefs[item.key] })}
                    >
                      <span className="switch-thumb" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 className="ov-card-title">{t.security}</h2>
              <p className="ov-card-sub">{t.securitySub}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                <button type="button" className="btn btn-primary" onClick={() => shell.openLogModal({ mode: 'import' })}>
                  <Upload size={14} /> {t.importNewCsv}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(true)}>
                  <RotateCcw size={14} /> {t.resetCsv}
                </button>
              </div>
            </div>
          )}

          {tab === 'appearance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <h2 className="ov-card-title">{t.appearance}</h2>
                <p className="ov-card-sub">{t.appearanceSub}</p>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className={`btn btn-sm ${settings.theme === 'light' ? 'btn-primary' : 'btn-secondary'}`} onClick={(e) => applyTheme('light', e.currentTarget)}>
                  {DICT[lang].tooltips.lightMode}
                </button>
                <button type="button" className={`btn btn-sm ${settings.theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`} onClick={(e) => applyTheme('dark', e.currentTarget)}>
                  {DICT[lang].tooltips.darkMode}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
                {PALETTE_ORDER.map((pid) => {
                  const def = PALETTES[pid];
                  const lbl = PALETTE_LABELS[lang][pid];
                  const active = settings.palette === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      className="subcard"
                      style={{ padding: 12, textAlign: 'left', borderColor: active ? 'var(--accent-1)' : undefined, display: 'flex', flexDirection: 'column', gap: 6 }}
                      onClick={(e) => applyPalette(pid, e.currentTarget)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="palette-swatches">
                          {def.colors.map((hex, i) => <span key={i} className="palette-swatch-dot" style={{ background: hex }} />)}
                        </span>
                        {active && <Check size={14} style={{ color: 'var(--accent-1)' }} />}
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{lbl.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{lbl.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{t.reduceMotion}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{t.reduceMotionSub}</div>
                </div>
                <button type="button" role="switch" aria-checked={settings.reduceMotion} className="switch" onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}>
                  <span className="switch-thumb" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {confirmReset && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setConfirmReset(false)}>
          <div className="modal-panel">
            <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{t.resetCsv}?</h2>
            <p style={{ fontSize: 13, color: 'var(--fg-muted)', marginBottom: 16 }}>
              {lang === 'es'
                ? 'Restaura los 1,971 registros originales de Timesheet_211226.csv y la configuración predeterminada en español.'
                : 'Restores the original 1,971 entries from Timesheet_211226.csv and default settings.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(false)}>{t.cancel}</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  resetSeedData();
                  setConfirmReset(false);
                  setNotice(lang === 'es' ? 'Datos originales restaurados.' : 'Original CSV restored.');
                }}
              >
                {lang === 'es' ? 'Confirmar' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
