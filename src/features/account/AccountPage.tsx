import { useState } from 'react';
import { Award, Briefcase, CheckCircle2, Edit3, Mail, MapPin, Plus, Trash2, User, Wrench, X } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, formatHours } from '@/i18n/translations';
import { ProfileAvatarSvg } from '@/components/SpectraLogo';

export function AccountPage() {
  const lang = useTimesheetStore((s) => s.settings.lang);
  const settings = useTimesheetStore((s) => s.settings);
  const profile = useTimesheetStore((s) => s.profile);
  const connectedTools = useTimesheetStore((s) => s.connectedTools);
  const accessPrefs = useTimesheetStore((s) => s.accessPrefs);
  const updateProfile = useTimesheetStore((s) => s.updateProfile);
  const updateAccessPrefs = useTimesheetStore((s) => s.updateAccessPrefs);
  const addConnectedTool = useTimesheetStore((s) => s.addConnectedTool);
  const setPrimaryTool = useTimesheetStore((s) => s.setPrimaryTool);
  const removeConnectedTool = useTimesheetStore((s) => s.removeConnectedTool);
  const t = DICT[lang].account;

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [fullName, setFullName] = useState(profile.fullName);
  const [role, setRole] = useState(profile.role);
  const [email, setEmail] = useState(profile.email);
  const [location, setLocation] = useState(profile.location);
  const [toolOpen, setToolOpen] = useState(false);
  const [toolName, setToolName] = useState('');
  const [toolCat, setToolCat] = useState('Diseño / Código');
  const [toolHandle, setToolHandle] = useState('');

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      <div className="enter-group enter-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 16 }}>
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <ProfileAvatarSvg size={58} />
              <div>
                <h2 style={{ fontSize: 19, fontWeight: 700 }}>{profile.displayName}</h2>
                <div style={{ fontSize: 12, color: 'var(--fg-muted)' }}>{profile.role}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 7 }}>
                  <span className="badge badge-success"><CheckCircle2 size={11} /> {t.verified}</span>
                  <span className="badge" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)' }}>
                    <Award size={11} /> {profile.tier}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setDisplayName(profile.displayName);
                setFullName(profile.fullName);
                setRole(profile.role);
                setEmail(profile.email);
                setLocation(profile.location);
                setEditing((v) => !v);
              }}
            >
              <Edit3 size={13} /> {editing ? t.cancel : t.editProfile}
            </button>
          </div>

          {editing ? (
            <form
              style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile({ displayName, fullName, role, email, location });
                setEditing(false);
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 4 }}>{t.displayName}</label>
                <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 4 }}>{t.fullName}</label>
                <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 4 }}>{t.role}</label>
                <input className="input" value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, marginBottom: 4 }}>{t.email}</label>
                <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>{t.cancel}</button>
                <button type="submit" className="btn btn-primary btn-sm">{t.saveProfile}</button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: t.fullName, val: profile.fullName, icon: User },
                { label: t.role, val: profile.role, icon: Briefcase },
                { label: t.email, val: profile.email, icon: Mail },
                { label: t.location, val: profile.location, icon: MapPin },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.label} className="subcard" style={{ padding: 11, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Icon size={15} style={{ color: 'var(--fg-muted)', flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 10.5, color: 'var(--fg-muted)' }}>{f.label}</div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.val}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.toolsTitle}</h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setToolOpen(true)}>
              <Plus size={13} /> {t.linkTool}
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {connectedTools.map((tl) => (
              <div key={tl.id} className="subcard" style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 34, height: 34, borderRadius: 10, background: `${tl.color}22`, color: tl.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Wrench size={15} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{tl.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{tl.category} · {tl.handle}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {tl.primary ? (
                    <span className="badge" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)' }}>{t.primary}</span>
                  ) : (
                    <>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPrimaryTool(tl.id)}>{t.makePrimary}</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeConnectedTool(tl.id)} aria-label="Remove"><Trash2 size={13} /></button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.accessTitle}</h2>
            <span className="badge badge-info">{t.accessBadge}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {(
              [
                { key: 'autoBackup', es: 'Persistencia local automática', en: 'Automatic local persistence' },
                { key: 'phase2Ready', es: 'Perfil estructurado para login Fase 2', en: 'Profile structured for Phase 2 auth' },
                { key: 'showCsvExport', es: 'Habilitar exportación CSV institucional', en: 'Enable official CSV export' },
              ] as const
            ).map((item) => (
              <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>{lang === 'es' ? item.es : item.en}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={accessPrefs[item.key]}
                  className="switch"
                  onClick={() => updateAccessPrefs({ [item.key]: !accessPrefs[item.key] })}
                >
                  <span className="switch-thumb" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 className="ov-card-title">{t.limitsTitle}</h2>
            <span style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{t.limitsSub}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: lang === 'es' ? 'Jornada diaria estándar' : 'Daily standard workday', val: formatHours(settings.dailyTargetHours, 0), pct: 100, col: 'var(--accent-1)' },
              { label: lang === 'es' ? 'Capacidad semanal (5 días)' : 'Weekly capacity (5 days)', val: formatHours(settings.dailyTargetHours * 5, 0), pct: 80, col: 'var(--accent-2)' },
              { label: lang === 'es' ? 'Meta mensual configurada' : 'Configured monthly target', val: formatHours(settings.monthlyTargetHours, 0), pct: 90, col: 'var(--accent-4)' },
            ].map((l) => (
              <div key={l.label}>
                <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
                  <span>{l.label}</span>
                  <strong>{l.val}</strong>
                </div>
                <div className="hatched-track" style={{ height: 7 }}>
                  <div style={{ width: `${l.pct}%`, height: '100%', background: l.col, borderRadius: 999 }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {toolOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setToolOpen(false)}>
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>{t.linkTool}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setToolOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!toolName.trim()) return;
                addConnectedTool(toolName, toolCat, toolHandle);
                setToolName('');
                setToolOpen(false);
              }}
            >
              <input className="input" placeholder="Ej. GitHub / Notion" value={toolName} onChange={(e) => setToolName(e.target.value)} required />
              <input className="input" placeholder="Categoría" value={toolCat} onChange={(e) => setToolCat(e.target.value)} />
              <input className="input" placeholder="Workspace / usuario" value={toolHandle} onChange={(e) => setToolHandle(e.target.value)} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setToolOpen(false)}>{t.cancel}</button>
                <button type="submit" className="btn btn-primary">{lang === 'es' ? 'Agregar' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
