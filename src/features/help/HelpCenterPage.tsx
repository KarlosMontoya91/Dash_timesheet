import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, FolderKanban, MessageSquare, Plus, Search, Upload, X } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT } from '@/i18n/translations';

const FAQS = [
  {
    id: 'f1',
    cat: 'Registros',
    qEs: '¿Cómo importo un nuevo reporte CSV de Timesheet?',
    aEs: 'Usa el botón "Importar CSV" en Inicio, Bitácora o Ajustes → Cuenta y Datos. Puedes reemplazar el histórico o combinar nuevos días sin perder tus notas ni metas.',
    qEn: 'How do I import a new Timesheet CSV export?',
    aEn: 'Click "Import CSV" in Overview, Activity, or Settings → Account & Data. Choose Replace or Merge to update all 14 views immediately.',
    tags: ['csv', 'importar', 'import'],
  },
  {
    id: 'f2',
    cat: 'Calendario',
    qEs: '¿Cómo veo mis actividades pasadas en el Calendario?',
    aEs: 'Abre Calendario en el menú lateral y navega cualquier mes de 2024, 2025 o 2026 con las flechas. Cada día muestra el total de horas y sus actividades.',
    qEn: 'How do I inspect past activities in Calendar?',
    aEn: 'Open Calendar in the left rail and use the month arrows to browse 2024–2026. Every logged day shows total hours and category chips.',
    tags: ['calendario', 'calendar', 'horas'],
  },
  {
    id: 'f3',
    cat: 'Proyectos',
    qEs: '¿Qué pasa al mover una tarjeta a Entregado en el Tablero?',
    aEs: 'Se crea automáticamente un borrador vinculado en Cortes de Timesheet listo para revisión e impresión en PDF.',
    qEn: 'What happens when I move a card to Delivered on the Board?',
    aEn: 'It automatically drafts a linked summary in Timesheet Sheets ready for review and PDF printing.',
    tags: ['tablero', 'board', 'proyectos', 'cortes'],
  },
  {
    id: 'f4',
    cat: 'Cuenta',
    qEs: '¿Cómo funcionará la Fase 2 multiusuario?',
    aEs: 'Actualmente todo se guarda en tu navegador (perfil personal de Karlos Montoya). El modelo de datos ya separa perfil, registros, metas y notas por usuario para conectar autenticación en la siguiente fase.',
    qEn: 'How is Phase 2 multi-user login supported?',
    aEn: 'Currently data persists locally for Karlos Montoya. The state schema already isolates profile, entries, goals, and notes per user for Phase 2 authentication.',
    tags: ['cuenta', 'login', 'fase', 'idioma'],
  },
];

export function HelpCenterPage() {
  const navigate = useNavigate();
  const lang = useTimesheetStore((s) => s.settings.lang);
  const theme = useTimesheetStore((s) => s.settings.theme);
  const t = DICT[lang].help;

  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>('f1');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter((f) => {
      const text = `${f.qEs} ${f.aEs} ${f.qEn} ${f.aEn} ${f.tags.join(' ')}`.toLowerCase();
      return text.includes(q);
    });
  }, [query]);

  const bannerBg = theme === 'dark' ? '#f5f5f7' : '#141416';
  const bannerFg = theme === 'dark' ? '#141416' : '#ffffff';
  const bannerInputBg = theme === 'dark' ? '#18171a' : '#f4f4f6';
  const bannerInputFg = theme === 'dark' ? '#f5f5f7' : '#141416';

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      <section
        className="card enter-group enter-delay-1"
        style={{ position: 'relative', overflow: 'hidden', background: bannerBg, color: bannerFg, borderColor: 'transparent', padding: '34px 20px', textAlign: 'center', marginBottom: 16 }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 42% 0%, var(--accent-1), transparent 44%), radial-gradient(circle at 60% 10%, var(--accent-2), transparent 42%), radial-gradient(circle at 52% 95%, var(--accent-4), transparent 36%)',
            opacity: theme === 'dark' ? 0.34 : 0.48,
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 480, margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 3vw, 27px)', fontWeight: 700, marginBottom: 16 }}>
            {t.heroTitle}
          </h2>
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)' }} />
            <input
              type="search"
              placeholder={t.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ width: '100%', height: 44, borderRadius: 999, border: 'none', padding: '0 18px 0 42px', background: bannerInputBg, color: bannerInputFg, fontSize: 13.5 }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 7, flexWrap: 'wrap', fontSize: 12 }}>
            <span style={{ opacity: 0.72 }}>{t.popular}</span>
            {(lang === 'es' ? ['csv', 'calendario', 'tablero', 'cuenta'] : ['csv', 'calendar', 'board', 'login']).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                style={{ border: 'none', borderRadius: 999, padding: '4px 11px', fontSize: 11.5, fontWeight: 600, background: theme === 'dark' ? 'rgba(20,20,22,0.1)' : 'rgba(255,255,255,0.14)', color: bannerFg }}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="enter-group enter-delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14, marginBottom: 16 }}>
        {[
          { es: 'Registros', en: 'Logging', icon: Clock, accent: 1, route: '/activity' },
          { es: 'Calendario', en: 'Calendar', icon: Calendar, accent: 2, route: '/schedule' },
          { es: 'Proyectos', en: 'Projects', icon: FolderKanban, accent: 3, route: '/manage' },
          { es: 'Importar CSV', en: 'CSV Import', icon: Upload, accent: 4, route: '/settings' },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <button key={c.es} type="button" className="card" onClick={() => navigate(c.route)} style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: `var(--accent-${c.accent}-tint)`, color: `var(--accent-${c.accent})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={16} />
              </span>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{lang === 'es' ? c.es : c.en}</div>
            </button>
          );
        })}
      </div>

      <div className="enter-group enter-delay-3" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.65fr) minmax(260px, 1fr)', gap: 16, alignItems: 'start' }}>
        <section className="card">
          <h2 className="ov-card-title" style={{ marginBottom: 14 }}>{t.faqTitle}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="subcard" style={{ padding: '13px 15px' }}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId((cur) => (cur === item.id ? null : item.id))}
                    style={{ width: '100%', border: 'none', background: 'transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, textAlign: 'left', fontWeight: 600, fontSize: 13.5, padding: 0 }}
                  >
                    <span>{lang === 'es' ? item.qEs : item.qEn}</span>
                    <span style={{ width: 24, height: 24, borderRadius: '50%', background: isOpen ? 'var(--bg-pill-active)' : 'var(--bg-card)', color: isOpen ? 'var(--fg-pill-active)' : 'var(--fg-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {isOpen ? <X size={13} /> : <Plus size={13} />}
                    </span>
                  </button>
                  {isOpen && <p style={{ marginTop: 10, fontSize: 12.5, color: 'var(--fg-secondary)', lineHeight: 1.55 }}>{lang === 'es' ? item.aEs : item.aEn}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="card">
            <h2 className="ov-card-title">{t.stillStuck}</h2>
            <p className="ov-card-sub" style={{ marginBottom: 14 }}>{t.stillStuckSub}</p>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              style={{ width: '100%', border: 'none', borderRadius: 14, padding: '13px 14px', background: 'var(--accent-1-grad)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, textAlign: 'left' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <MessageSquare size={16} />
                <strong style={{ fontSize: 13 }}>{t.openNotes}</strong>
              </span>
              <ArrowRight size={15} />
            </button>
          </section>
          <section className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{t.statusTitle}</div>
                <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{t.statusSub}</div>
              </div>
              <span className="badge badge-success">● OK</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
