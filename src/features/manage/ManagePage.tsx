import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  Check,
  Copy,
  Eye,
  FolderKanban,
  Pause,
  Play,
  Plus,
  RotateCw,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, formatHours, translateActivityType } from '@/i18n/translations';
import { computeGroupBreakdown } from '@/domain/timesheet';
import type { ProjectCard } from '@/domain/types';
import './Manage.css';

export function ManagePage() {
  const navigate = useNavigate();
  const lang = useTimesheetStore((s) => s.settings.lang);
  const monthlyTarget = useTimesheetStore((s) => s.settings.monthlyTargetHours);
  const entries = useTimesheetStore((s) => s.entries);
  const projectCards = useTimesheetStore((s) => s.projectCards);
  const selectedProjectId = useTimesheetStore((s) => s.selectedProjectId);
  const departments = useTimesheetStore((s) => s.departments);

  const selectProject = useTimesheetStore((s) => s.selectProject);
  const toggleProjectPause = useTimesheetStore((s) => s.toggleProjectPause);
  const toggleProjectControl = useTimesheetStore((s) => s.toggleProjectControl);
  const addProjectCard = useTimesheetStore((s) => s.addProjectCard);
  const toggleDepartmentActive = useTimesheetStore((s) => s.toggleDepartmentActive);
  const updateSettings = useTimesheetStore((s) => s.updateSettings);

  const t = DICT[lang].manage;
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [newApp, setNewApp] = useState('');
  const [newDep, setNewDep] = useState('Secretaría de Administración');
  const [newStyle, setNewStyle] = useState<ProjectCard['style']>('prism');

  const activeProj = projectCards.find((p) => p.id === selectedProjectId) ?? projectCards[0];

  const projEntries = useMemo(
    () => entries.filter((e) => e.app === activeProj.appName),
    [entries, activeProj.appName],
  );
  const projHours = useMemo(
    () => Math.round(projEntries.reduce((s, e) => s + e.hours, 0) * 10) / 10,
    [projEntries],
  );
  const projTopTypes = useMemo(
    () => computeGroupBreakdown(projEntries, (e) => e.activityType, { limit: 3 }),
    [projEntries],
  );
  const latestMonthHrs = useMemo(() => {
    const mk = entries[0]?.day.slice(0, 7) ?? '2026-12';
    return Math.round(entries.filter((e) => e.day.startsWith(mk)).reduce((s, e) => s + e.hours, 0) * 10) / 10;
  }, [entries]);

  const handleCopy = () => {
    const summary = `${activeProj.appName} (${activeProj.dependency}) — ${formatHours(projHours)} · ${projEntries.length} registros`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setNewOpen(true)}>
            <Plus size={15} /> {t.newProject}
          </button>
        </div>
      </div>

      <div
        className="enter-group enter-delay-1"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 16, alignItems: 'start' }}
      >
        {/* 3D Project Card */}
        <section className="card" aria-label={t.yourProjects}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.yourProjects}</h2>
            <span style={{ fontSize: 12, color: 'var(--fg-muted)' }}>
              {projectCards.length} {t.projectsCount}
            </span>
          </div>

          <div className="subcard" style={{ padding: '20px 14px 12px', textAlign: 'center' }}>
            <div className="card-stage">
              <div
                className={`card-3d ${flipped ? 'is-flipped' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={activeProj.appName}
                onClick={() => setFlipped((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((v) => !v);
                  }
                }}
              >
                <div className={`card-face ${activeProj.style === 'obsidian' ? 'is-obsidian' : 'is-prism'} ${activeProj.paused ? 'is-frozen' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge" style={{ background: '#ffffff', color: '#141416', fontSize: 11 }}>
                      {activeProj.paused ? (lang === 'es' ? 'Pausado' : 'Paused') : (lang === 'es' ? 'Activo' : 'Active')}
                    </span>
                    <span className="tabular" style={{ fontWeight: 700, fontSize: 12, opacity: 0.85 }}>
                      {activeProj.code}
                    </span>
                  </div>

                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 11, opacity: 0.75 }}>{activeProj.dependency}</div>
                    <div style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>{activeProj.appName}</div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', textAlign: 'left' }}>
                    <div>
                      <div style={{ fontSize: 10, opacity: 0.7 }}>{lang === 'es' ? 'HORAS ACUMULADAS' : 'TOTAL HOURS'}</div>
                      <div className="tabular" style={{ fontSize: 21, fontWeight: 700 }}>
                        {formatHours(projHours)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 10, opacity: 0.7 }}>{lang === 'es' ? 'REGISTROS' : 'ENTRIES'}</div>
                      <div className="tabular" style={{ fontSize: 14, fontWeight: 700 }}>{projEntries.length}</div>
                    </div>
                  </div>
                </div>

                <div className={`card-face card-back ${activeProj.style === 'obsidian' ? 'is-obsidian' : 'is-prism'} ${activeProj.paused ? 'is-frozen' : ''}`}>
                  <div className="card-magstripe" />
                  <div style={{ padding: '0 20px', textAlign: 'left' }}>
                    <div style={{ fontSize: 10, opacity: 0.75, marginBottom: 6 }}>
                      {lang === 'es' ? 'PRINCIPALES ACTIVIDADES' : 'TOP DISCIPLINES'}
                    </div>
                    {projTopTypes.length === 0 ? (
                      <div style={{ fontSize: 12, opacity: 0.85 }}>{lang === 'es' ? 'Sin registros aún' : 'No entries yet'}</div>
                    ) : (
                      projTopTypes.map((tp) => (
                        <div key={tp.key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                          <span>{translateActivityType(tp.key, lang)}</span>
                          <strong className="tabular">{formatHours(tp.hours)}</strong>
                        </div>
                      ))
                    )}
                  </div>
                  <div style={{ padding: '0 20px', fontSize: 10, opacity: 0.7, textAlign: 'left' }}>
                    {lang === 'es' ? 'Último registro:' : 'Latest entry:'} {projEntries[0]?.day ?? '—'}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{t.tapToFlip}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 12, flexWrap: 'wrap' }}>
            {projectCards.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`btn btn-sm ${p.id === activeProj.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => selectProject(p.id)}
              >
                {p.code}
              </button>
            ))}
          </div>

          <div className="card-action-grid">
            <button type="button" className={`card-action-tile ${activeProj.paused ? 'is-active' : ''}`} onClick={() => toggleProjectPause(activeProj.id)}>
              {activeProj.paused ? <Play size={15} /> : <Pause size={15} />}
              <span>{activeProj.paused ? t.resume : t.pause}</span>
            </button>
            <button type="button" className="card-action-tile" onClick={() => navigate(`/activity?q=${encodeURIComponent(activeProj.appName)}`)}>
              <Eye size={15} />
              <span>{t.viewLogs}</span>
            </button>
            <button type="button" className="card-action-tile" onClick={handleCopy}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? t.copied : t.copySummary}</span>
            </button>
            <button type="button" className={`card-action-tile ${flipped ? 'is-active' : ''}`} onClick={() => setFlipped((v) => !v)}>
              <RotateCw size={15} />
              <span>{t.flipCard}</span>
            </button>
          </div>
        </section>

        {/* Controls + Monthly Target Slider */}
        <section className="card" aria-label={t.controlsTitle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.controlsTitle}</h2>
            <span className={`badge ${activeProj.paused ? 'badge-warning' : 'badge-success'}`}>
              {activeProj.paused ? (lang === 'es' ? 'Pausado' : 'Paused') : (lang === 'es' ? 'Activo' : 'Active')}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {(
              [
                { key: 'priority', title: t.ctrlPriority, sub: t.ctrlPrioritySub, icon: FolderKanban },
                { key: 'trackGoal', title: t.ctrlTrackGoal, sub: t.ctrlTrackGoalSub, icon: Target },
                { key: 'reminders', title: t.ctrlReminders, sub: t.ctrlRemindersSub, icon: Bell },
                { key: 'aiAssist', title: t.ctrlAiAssist, sub: t.ctrlAiAssistSub, icon: Sparkles },
              ] as const
            ).map((ctrl) => {
              const Icon = ctrl.icon;
              return (
                <div key={ctrl.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="deals-kpi-icon" style={{ background: 'var(--bg-inset)', color: 'var(--fg-secondary)' }}>
                      <Icon size={15} />
                    </span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{ctrl.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{ctrl.sub}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={activeProj.controls[ctrl.key]}
                    aria-label={ctrl.title}
                    className="switch"
                    onClick={() => toggleProjectControl(activeProj.id, ctrl.key)}
                  >
                    <span className="switch-thumb" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="subcard" style={{ marginTop: 18, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
              <label htmlFor="goal-hrs-slider" style={{ fontSize: 12.5, fontWeight: 600 }}>
                {t.monthlyGoalSlider}
              </label>
              <strong className="tabular" style={{ fontSize: 18 }}>
                {formatHours(monthlyTarget, 0)}
              </strong>
            </div>
            <input
              id="goal-hrs-slider"
              type="range"
              min={120}
              max={220}
              step={4}
              value={monthlyTarget}
              onChange={(e) => updateSettings({ monthlyTargetHours: Number(e.target.value) })}
              className="range-slider"
            />
            <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--fg-muted)', marginTop: 6 }}>
              <span>120 h</span>
              <span>{formatHours(latestMonthHrs)} ({Math.round((latestMonthHrs / monthlyTarget) * 100)}%)</span>
              <span>220 h</span>
            </div>
          </div>
        </section>
      </div>

      {/* Departments Grid */}
      <section className="card enter-group enter-delay-2" style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 12 }}>
          <h2 className="ov-card-title">{t.depsTitle}</h2>
          <p className="ov-card-sub">{t.depsSub}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
          {departments.map((d) => {
            const hrs = Math.round(entries.filter((e) => e.dependency === d.name).reduce((s, e) => s + e.hours, 0) * 10) / 10;
            return (
              <div key={d.id} className="subcard" style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span className="deals-kpi-icon" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)', flexShrink: 0 }}>
                    <Building2 size={14} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</div>
                    <div className="tabular" style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{formatHours(hrs)}</div>
                  </div>
                </div>
                <button type="button" role="switch" aria-checked={d.active} aria-label={d.name} className="switch" onClick={() => toggleDepartmentActive(d.id)}>
                  <span className="switch-thumb" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {newOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setNewOpen(false)}>
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>{t.newProject}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNewOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!newApp.trim()) return;
                addProjectCard(newApp, newDep, newStyle);
                setNewApp('');
                setNewOpen(false);
              }}
            >
              <input className="input" placeholder={lang === 'es' ? 'Nombre de aplicación / proyecto' : 'Application / project name'} value={newApp} onChange={(e) => setNewApp(e.target.value)} required />
              <input className="input" value={newDep} onChange={(e) => setNewDep(e.target.value)} />
              <select className="select" value={newStyle} onChange={(e) => setNewStyle(e.target.value as ProjectCard['style'])}>
                <option value="prism">Prism Gradient</option>
                <option value="obsidian">Obsidian Matte</option>
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setNewOpen(false)}>{lang === 'es' ? 'Cancelar' : 'Cancel'}</button>
                <button type="submit" className="btn btn-primary">{lang === 'es' ? 'Crear' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
