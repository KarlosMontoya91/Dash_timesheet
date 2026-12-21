import { useMemo, useState } from 'react';
import { Award, Check, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, formatHours } from '@/i18n/translations';
import { computePeriodSummary } from '@/domain/timesheet';
import { useCountUp } from '@/motion/useCountUp';

export function ProgramPage() {
  const lang = useTimesheetStore((s) => s.settings.lang);
  const profile = useTimesheetStore((s) => s.profile);
  const entries = useTimesheetStore((s) => s.entries);
  const habitOffers = useTimesheetStore((s) => s.habitOffers);
  const milestoneHistory = useTimesheetStore((s) => s.milestoneHistory);
  const toggleHabitOffer = useTimesheetStore((s) => s.toggleHabitOffer);
  const addMilestoneRecord = useTimesheetStore((s) => s.addMilestoneRecord);
  const t = DICT[lang].program;

  const [tierTab, setTierTab] = useState<'Bronce' | 'Plata' | 'Senior'>('Senior');
  const summary = useMemo(() => computePeriodSummary(entries), [entries]);
  const animHours = useCountUp(summary.totalHours, 720);

  const nextTarget = 7000;
  const remaining = Math.max(0, Math.round((nextTarget - summary.totalHours) * 10) / 10);
  const pct = Math.min(100, Math.round((summary.totalHours / nextTarget) * 100));
  const activeCount = habitOffers.filter((h) => h.activated).length;

  const tiers = {
    Bronce: lang === 'es'
      ? ['1,000+ horas documentadas', 'Historial anual exportable en CSV', 'Calendario mensual de actividades']
      : ['1,000+ hours logged', 'Annual exportable CSV history', 'Monthly activity calendar'],
    Plata: lang === 'es'
      ? ['3,000+ horas documentadas', 'Comparativa multi-año (2024–2026)', 'Indicador de puntualidad diaria', 'Tablero de entregables Kanban']
      : ['3,000+ hours logged', 'Multi-year comparison (2024–2026)', 'Same-day logging indicator', 'Deliverables Kanban board'],
    Senior: lang === 'es'
      ? ['6,000+ horas documentadas', 'Control integral de 15+ aplicaciones', 'Importación dinámica de CSV', 'Cortes mensuales imprimibles', 'Base lista para Fase 2 multiusuario']
      : ['6,000+ hours logged', 'Full tracking across 15+ apps', 'Live CSV import & sync', 'Printable monthly timesheet sheets', 'Ready for Phase 2 multi-user'],
  };

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      <div className="enter-group enter-delay-1" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(260px, 1fr)', gap: 16 }}>
        <section
          className="card"
          style={{
            background:
              'radial-gradient(circle at 18% 20%, var(--accent-3), transparent 48%), radial-gradient(circle at 86% 85%, var(--accent-2), transparent 55%), var(--accent-1-grad)',
            color: '#ffffff',
            borderColor: 'transparent',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 235,
            padding: 24,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '5px 11px' }}>
              <Award size={13} /> {profile.tier} · {profile.displayName}
            </span>
            <span style={{ fontSize: 12, opacity: 0.9 }}>{t.memberSince}</span>
          </div>

          <div style={{ margin: '18px 0' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: 700, letterSpacing: '-0.03em' }}>
                {Math.round(animHours).toLocaleString('en-US')}
              </span>
              <span style={{ fontSize: 15, opacity: 0.9 }}>{t.hoursAccumulated}</span>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, opacity: 0.92 }}>
              <span>{profile.tier}</span>
              <span className="tabular">{remaining} {t.toNextLevel}</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.25)', overflow: 'hidden', marginBottom: 16 }}>
              <div style={{ width: `${pct}%`, height: '100%', background: '#ffffff', borderRadius: 999 }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                style={{ background: '#ffffff', color: '#141416' }}
                onClick={() =>
                  addMilestoneRecord(
                    `Hito personal registrado (${formatHours(summary.totalHours)})`,
                    `Personal milestone logged (${formatHours(summary.totalHours)})`,
                    summary.totalHours,
                  )
                }
              >
                <Trophy size={14} /> {t.claimMilestone}
              </button>
              <span className="tabular" style={{ fontSize: 12.5, opacity: 0.9 }}>
                {summary.uniqueDays} {DICT[lang].overview.workdays.toLowerCase()} · {summary.productivePct}% {DICT[lang].overview.productiveShare}
              </span>
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="ov-card-title" style={{ marginBottom: 12 }}>{t.tierBenefits}</h2>
          <div className="segmented-control" role="tablist" style={{ marginBottom: 14 }}>
            {(['Bronce', 'Plata', 'Senior'] as const).map((tier) => (
              <button key={tier} type="button" role="tab" aria-selected={tierTab === tier} className={`seg-btn ${tierTab === tier ? 'is-active' : ''}`} onClick={() => setTierTab(tier)}>
                {tier}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tiers[tierTab].map((b) => (
              <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
                <CheckCircle2 size={15} style={{ color: 'var(--accent-1)', flexShrink: 0 }} />
                <span>{b}</span>
              </div>
            ))}
          </div>
          {tierTab === profile.tier && (
            <div className="subcard" style={{ marginTop: 14, padding: '8px 11px', fontSize: 11.5, color: 'var(--fg-muted)' }}>
              {t.currentTier}
            </div>
          )}
        </section>
      </div>

      <div className="enter-group enter-delay-2" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(260px, 1fr)', gap: 16, marginTop: 16, alignItems: 'start' }}>
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
            <div>
              <h2 className="ov-card-title">{t.habitsTitle}</h2>
              <p className="ov-card-sub">{t.habitsSub}</p>
            </div>
            <span className="badge" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)' }}>
              {activeCount} {t.activeCount}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: 10 }}>
            {habitOffers.map((h) => (
              <div key={h.id} className="subcard" style={{ padding: 13, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                    <span style={{ width: 24, height: 24, borderRadius: 7, background: `var(--accent-${h.accentIndex}-tint)`, color: `var(--accent-${h.accentIndex})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Sparkles size={13} />
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{lang === 'es' ? h.badgeEs : h.badgeEn}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{lang === 'es' ? h.titleEs : h.titleEn}</div>
                  <p style={{ fontSize: 11.5, color: 'var(--fg-muted)', marginTop: 3 }}>{lang === 'es' ? h.descEs : h.descEn}</p>
                </div>
                <button type="button" className={`btn btn-sm ${h.activated ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%' }} onClick={() => toggleHabitOffer(h.id)}>
                  {h.activated ? <><Check size={13} /> {t.activated}</> : t.activate}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="ov-card-title" style={{ marginBottom: 14 }}>{t.historyTitle}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {milestoneHistory.map((m) => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)', fontSize: 12.5, gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{lang === 'es' ? m.titleEs : m.titleEn}</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{m.date}</div>
                </div>
                <strong className="tabular" style={{ color: 'var(--accent-1)', whiteSpace: 'nowrap' }}>
                  {formatHours(m.hoursDelta, 0)}
                </strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
