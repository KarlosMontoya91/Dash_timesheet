import { useId, useMemo, useState } from 'react';
import { BookOpen, Calendar, Clock, Code2, FileText, Layers, Plus, Sparkles, X, Zap } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, MONTHS_SHORT, formatHours } from '@/i18n/translations';
import { computeGoalLoggedHours, computeMonthlyBuckets } from '@/domain/timesheet';
import type { WorkGoal } from '@/domain/types';

export function SavingsPage() {
  const lang = useTimesheetStore((s) => s.settings.lang);
  const entries = useTimesheetStore((s) => s.entries);
  const goals = useTimesheetStore((s) => s.goals);
  const autoRules = useTimesheetStore((s) => s.autoHabitRules);
  const addGoal = useTimesheetStore((s) => s.addGoal);
  const addGoalHours = useTimesheetStore((s) => s.addGoalHours);
  const toggleAutoHabitRule = useTimesheetStore((s) => s.toggleAutoHabitRule);
  const t = DICT[lang].savings;
  const hatchId = useId();

  const [newOpen, setNewOpen] = useState(false);
  const [gName, setGName] = useState('');
  const [gTarget, setGTarget] = useState('120');
  const [gDate, setGDate] = useState('Dic 2026');
  const [addHrsGoalId, setAddHrsGoalId] = useState<string | null>(null);
  const [addHrsVal, setAddHrsVal] = useState('4');

  const computedGoals = useMemo(
    () =>
      goals.map((g) => {
        const logged = computeGoalLoggedHours(g, entries);
        const pct = Math.min(100, Math.round((logged / Math.max(1, g.targetHours)) * 100));
        return { ...g, logged, pct };
      }),
    [goals, entries],
  );

  const totalLogged = Math.round(computedGoals.reduce((s, g) => s + g.logged, 0) * 10) / 10;
  const totalTarget = computedGoals.reduce((s, g) => s + g.targetHours, 0);
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalLogged / totalTarget) * 100)) : 0;

  const monthly6 = useMemo(
    () => computeMonthlyBuckets(entries.filter((e) => e.day.startsWith('2026')), 6),
    [entries],
  );
  const maxBar = Math.max(1, ...monthly6.map((m) => m.totalHours));
  const activeRules = autoRules.filter((r) => r.enabled).length;
  const targetGoal = goals.find((g) => g.id === addHrsGoalId);

  const renderIcon = (icon: WorkGoal['icon']) => {
    switch (icon) {
      case 'code': return <Code2 size={15} />;
      case 'book': return <BookOpen size={15} />;
      case 'file': return <FileText size={15} />;
      case 'sparkles': return <Sparkles size={15} />;
      default: return <Layers size={15} />;
    }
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
            <Plus size={15} /> {t.newGoal}
          </button>
        </div>
      </div>

      <div className="enter-group enter-delay-1" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(260px, 1fr)', gap: 16, marginBottom: 16 }}>
        <section className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12.5, color: 'var(--fg-muted)' }}>{t.totalLogged}</div>
            <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em' }}>
              {formatHours(totalLogged)}
            </div>
            <div>
              <div className="hatched-track" style={{ height: 9 }}>
                <div style={{ width: `${overallPct}%`, height: '100%', borderRadius: 999, background: 'var(--accent-1)' }} />
              </div>
              <div className="tabular" style={{ fontSize: 11.5, color: 'var(--fg-muted)', marginTop: 7 }}>
                {overallPct}% / {formatHours(totalTarget, 0)} ({goals.length})
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, color: 'var(--fg-muted)', marginBottom: 10 }}>{t.monthlyTrend}</div>
            <svg viewBox="0 0 216 130" role="img" aria-label={t.monthlyTrend} style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
                  <rect width="6" height="6" fill="var(--accent-1)" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.36)" strokeWidth="2" />
                </pattern>
              </defs>
              {monthly6.map((m, i) => {
                const h = Math.max(18, Math.round((m.totalHours / maxBar) * 94));
                const x = i * 36 + 6;
                const y = 108 - h;
                const isLast = i === monthly6.length - 1;
                return (
                  <g key={m.monthKey}>
                    <rect x={x} y={y} width={24} height={h} rx={6} fill={isLast ? `url(#${hatchId})` : 'var(--bg-bar-track)'} />
                    <text x={x + 12} y={124} textAnchor="middle" fontSize="10" fill={isLast ? 'var(--fg-primary)' : 'var(--fg-muted)'} fontWeight={isLast ? 700 : 500}>
                      {MONTHS_SHORT[lang][m.monthIndex]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.autoRules}</h2>
            <span className="badge badge-success tabular">{activeRules} {t.onLabel}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {autoRules.map((r) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="deals-kpi-icon" style={{ background: 'var(--bg-inset)', color: 'var(--fg-secondary)' }}>
                    {r.icon === 'clock' ? <Clock size={14} /> : r.icon === 'zap' ? <Zap size={14} /> : <Calendar size={14} />}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{lang === 'es' ? r.titleEs : r.titleEn}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{lang === 'es' ? r.descEs : r.descEn}</div>
                  </div>
                </div>
                <button type="button" role="switch" aria-checked={r.enabled} className="switch" onClick={() => toggleAutoHabitRule(r.id)}>
                  <span className="switch-thumb" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 5 Circular Goal Rings */}
      <div className="enter-group enter-delay-2 savings-goals-grid">
        {computedGoals.map((g) => {
          const r = 38;
          const circ = 2 * Math.PI * r;
          const dashOffset = circ * (1 - g.pct / 100);
          const color = `var(--accent-${g.accentIndex})`;
          return (
            <article key={g.id} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10 }}>
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ width: 28, height: 28, borderRadius: 9, background: `var(--accent-${g.accentIndex}-tint)`, color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  {renderIcon(g.icon)}
                </span>
                <span className="badge badge-neutral" style={{ fontSize: 10.5 }}>{g.targetDate}</span>
              </div>

              <svg width="96" height="96" viewBox="0 0 96 96" role="img" aria-label={`${g.name}: ${g.pct}%`}>
                <circle cx="48" cy="48" r={r} fill="none" stroke="var(--bg-bar-track)" strokeWidth="7" />
                <circle cx="48" cy="48" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dashOffset} transform="rotate(-90 48 48)" style={{ transition: 'stroke-dashoffset 520ms var(--ease-out-expo)' }} />
                <text x="48" y="47" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--fg-primary)" className="tabular">{g.pct}%</text>
                <text x="48" y="61" textAnchor="middle" fontSize="10" fill="var(--fg-muted)">{t.completed}</text>
              </svg>

              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{g.name}</div>
                <div className="tabular" style={{ fontSize: 11.5, color: 'var(--fg-muted)', marginTop: 2 }}>
                  <strong style={{ color: 'var(--fg-primary)' }}>{formatHours(g.logged, 0)}</strong> / {formatHours(g.targetHours, 0)}
                </div>
              </div>

              <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => { setAddHrsGoalId(g.id); setAddHrsVal('4'); }}>
                <Plus size={12} /> {t.addHours}
              </button>
            </article>
          );
        })}
      </div>

      {targetGoal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setAddHrsGoalId(null)}>
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>{t.addHours} · {targetGoal.name}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddHrsGoalId(null)} aria-label="Close"><X size={16} /></button>
            </div>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              onSubmit={(e) => {
                e.preventDefault();
                addGoalHours(targetGoal.id, Number(addHrsVal) || 1);
                setAddHrsGoalId(null);
              }}
            >
              <input type="number" step="0.5" min="0.5" className="input tabular" value={addHrsVal} onChange={(e) => setAddHrsVal(e.target.value)} required />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setAddHrsGoalId(null)}>{lang === 'es' ? 'Cancelar' : 'Cancel'}</button>
                <button type="submit" className="btn btn-primary">{t.addHours}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {newOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setNewOpen(false)}>
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>{t.newGoal}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNewOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!gName.trim()) return;
                addGoal(gName, Number(gTarget) || 100, gDate, 'sparkles');
                setGName('');
                setNewOpen(false);
              }}
            >
              <input className="input" placeholder={lang === 'es' ? 'Nombre de la meta' : 'Goal name'} value={gName} onChange={(e) => setGName(e.target.value)} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input type="number" min="10" className="input tabular" value={gTarget} onChange={(e) => setGTarget(e.target.value)} />
                <input className="input" value={gDate} onChange={(e) => setGDate(e.target.value)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setNewOpen(false)}>{lang === 'es' ? 'Cancelar' : 'Cancel'}</button>
                <button type="submit" className="btn btn-primary">{lang === 'es' ? 'Crear meta' : 'Create goal'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
