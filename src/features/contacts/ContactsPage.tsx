import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, MessageCircle, Plus, Search, Star, X } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, formatHours } from '@/i18n/translations';
import type { ShellOutletContext } from '@/components/Shell';

export function ContactsPage({ shell }: { shell: ShellOutletContext }) {
  const navigate = useNavigate();
  const lang = useTimesheetStore((s) => s.settings.lang);
  const contacts = useTimesheetStore((s) => s.contacts);
  const toggleFavouriteContact = useTimesheetStore((s) => s.toggleFavouriteContact);
  const addContact = useTimesheetStore((s) => s.addContact);
  const quickLogContactSession = useTimesheetStore((s) => s.quickLogContactSession);
  const openThreadForContact = useTimesheetStore((s) => s.openThreadForContact);
  const t = DICT[lang].contacts;

  const [selectedId, setSelectedId] = useState(contacts[0]?.id ?? '');
  const [hoursStr, setHoursStr] = useState('1');
  const [sessionType, setSessionType] = useState<'Junta' | 'Apoyo a otros departamentos o colaboradores'>('Junta');
  const [tab, setTab] = useState<'all' | 'fav' | 'dep'>('all');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newType, setNewType] = useState<'Person' | 'Department'>('Person');

  const favourites = useMemo(() => contacts.filter((c) => c.favourite), [contacts]);
  const departments = useMemo(() => contacts.filter((c) => c.type === 'Department'), [contacts]);
  const selected = contacts.find((c) => c.id === selectedId) ?? contacts[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts.filter((c) => {
      if (tab === 'fav' && !c.favourite) return false;
      if (tab === 'dep' && c.type !== 'Department') return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.areaLabel.toLowerCase().includes(q) || c.defaultApp.toLowerCase().includes(q);
    });
  }, [contacts, tab, query]);

  const handleQuickLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const hrs = Number(hoursStr);
    const res = quickLogContactSession(selected.id, hrs, sessionType);
    if (res.ok) {
      setFeedback(
        lang === 'es'
          ? `Registradas ${formatHours(hrs)} con ${selected.name} en tu bitácora.`
          : `Logged ${formatHours(hrs)} with ${selected.name} in your activity log.`,
      );
    }
  };

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      {/* Quick Session Log Card */}
      <section
        className="card enter-group enter-delay-1"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, alignItems: 'center', marginBottom: 16 }}
      >
        <div>
          <h2 className="ov-card-title">{t.quickTitle}</h2>
          <p className="ov-card-sub" style={{ marginBottom: 14 }}>{t.quickSub}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {favourites.slice(0, 4).map((c) => {
              const isSel = c.id === selected?.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { setSelectedId(c.id); setFeedback(null); }}
                  style={{ border: 'none', background: isSel ? 'var(--bg-inset)' : 'transparent', padding: '8px 10px', borderRadius: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                >
                  <span
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${c.avatarGradient[0]}, ${c.avatarGradient[1]})`,
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: 13.5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: isSel ? '0 0 0 2.5px var(--bg-card), 0 0 0 4.5px var(--accent-1)' : 'none',
                    }}
                  >
                    {c.initials}
                  </span>
                  <span style={{ fontSize: 11.5, fontWeight: isSel ? 700 : 500 }}>{c.name.split(' ')[0]}</span>
                </button>
              );
            })}
            <button type="button" onClick={() => setAddOpen(true)} style={{ border: 'none', background: 'transparent', padding: '8px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 44, height: 44, borderRadius: '50%', border: '1.5px dashed var(--border-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-muted)' }}>
                <Plus size={16} />
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{t.newContact}</span>
            </button>
          </div>
        </div>

        {selected && (
          <form onSubmit={handleQuickLog} className="subcard" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ width: 30, height: 30, borderRadius: '50%', background: `linear-gradient(135deg, ${selected.avatarGradient[0]}, ${selected.avatarGradient[1]})`, color: '#fff', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  {selected.initials}
                </span>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--fg-muted)' }}>{t.loggingWith}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{selected.name}</div>
                </div>
              </div>
              <select className="select" style={{ width: 120, padding: '5px 8px', fontSize: 11.5 }} value={sessionType} onChange={(e) => setSessionType(e.target.value as 'Junta' | 'Apoyo a otros departamentos o colaboradores')}>
                <option value="Junta">{lang === 'es' ? 'Junta' : 'Meeting'}</option>
                <option value="Apoyo a otros departamentos o colaboradores">{lang === 'es' ? 'Asesoría' : 'Advisory'}</option>
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <input type="number" step="0.5" min="0.5" max="24" className="input tabular" value={hoursStr} onChange={(e) => setHoursStr(e.target.value)} style={{ fontSize: 19, fontWeight: 700, height: 44 }} />
              <span style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', fontSize: 12, fontWeight: 600, color: 'var(--fg-muted)' }}>
                {lang === 'es' ? 'HORAS' : 'HOURS'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              {[0.5, 1, 2, 4].map((h) => (
                <button key={h} type="button" className={`btn btn-sm ${Number(hoursStr) === h ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setHoursStr(String(h))}>
                  {h} h
                </button>
              ))}
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Clock size={14} /> {t.logHoursBtn} {formatHours(Number(hoursStr) || 0)}
            </button>

            {feedback && (
              <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--status-success)', fontWeight: 500 }}>
                <CheckCircle2 size={14} /> {feedback}
              </div>
            )}
          </form>
        )}
      </section>

      {/* Tabs + Grid */}
      <div className="enter-group enter-delay-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('all')}>{t.all} {contacts.length}</button>
          <button type="button" className={`btn btn-sm ${tab === 'fav' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('fav')}>{t.favourites} {favourites.length}</button>
          <button type="button" className={`btn btn-sm ${tab === 'dep' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('dep')}>{t.departments} {departments.length}</button>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)' }} />
          <input type="search" className="input" placeholder={t.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 34, borderRadius: 999, width: 215 }} />
        </div>
      </div>

      <div className="enter-group enter-delay-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))', gap: 14 }}>
        {filtered.map((c) => (
          <article key={c.id} className="card" style={{ textAlign: 'center', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleFavouriteContact(c.id)} style={{ position: 'absolute', top: 10, right: 10, padding: 4 }} aria-label="Favourite">
              <Star size={15} fill={c.favourite ? '#eab308' : 'none'} color={c.favourite ? '#eab308' : 'var(--fg-subtle)'} />
            </button>
            <span style={{ width: 48, height: 48, borderRadius: '50%', background: `linear-gradient(135deg, ${c.avatarGradient[0]}, ${c.avatarGradient[1]})`, color: '#fff', fontWeight: 700, fontSize: 15, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginTop: 4 }}>
              {c.initials}
            </span>
            <div style={{ fontWeight: 700, fontSize: 13.5 }}>{c.name}</div>
            <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{c.areaLabel}</div>
            <span className="badge badge-neutral">{c.type === 'Department' ? (lang === 'es' ? 'Dependencia' : 'Department') : (lang === 'es' ? 'Colaborador' : 'Collaborator')}</span>
            <div className="tabular" style={{ fontSize: 11, color: 'var(--fg-muted)', marginTop: 4 }}>{c.lastLoggedLabel}</div>

            <div style={{ display: 'flex', gap: 6, marginTop: 10, width: '100%', justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => shell.openLogModal({ mode: 'log', defaultApp: c.defaultApp })}>
                <Clock size={12} /> {t.logBtn}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  openThreadForContact(c.id);
                  navigate('/messages');
                }}
              >
                <MessageCircle size={12} /> {t.noteBtn}
              </button>
            </div>
          </article>
        ))}
      </div>

      {addOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setAddOpen(false)}>
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>{lang === 'es' ? 'Nuevo contacto / dependencia' : 'New contact / department'}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!newName.trim()) return;
                addContact(newName, '', newType, newArea || 'Dirección TI', 'Vía - Sistema de Diseño');
                setNewName('');
                setNewArea('');
                setAddOpen(false);
              }}
            >
              <input className="input" placeholder={lang === 'es' ? 'Nombre' : 'Name'} value={newName} onChange={(e) => setNewName(e.target.value)} required />
              <input className="input" placeholder={lang === 'es' ? 'Área / Dependencia' : 'Area / Department'} value={newArea} onChange={(e) => setNewArea(e.target.value)} />
              <select className="select" value={newType} onChange={(e) => setNewType(e.target.value as 'Person' | 'Department')}>
                <option value="Person">{lang === 'es' ? 'Colaborador' : 'Collaborator'}</option>
                <option value="Department">{lang === 'es' ? 'Dependencia' : 'Department'}</option>
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setAddOpen(false)}>{lang === 'es' ? 'Cancelar' : 'Cancel'}</button>
                <button type="submit" className="btn btn-primary">{lang === 'es' ? 'Guardar' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
