import { useMemo, useState } from 'react';
import { Paperclip, Search, Send, Smile } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT } from '@/i18n/translations';
import { SpectraLogo } from '@/components/SpectraLogo';

export function MessagesPage() {
  const lang = useTimesheetStore((s) => s.settings.lang);
  const threads = useTimesheetStore((s) => s.noteThreads);
  const activeThreadId = useTimesheetStore((s) => s.activeThreadId);
  const selectThread = useTimesheetStore((s) => s.selectThread);
  const addNoteMessage = useTimesheetStore((s) => s.addNoteMessage);
  const t = DICT[lang].messages;

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pinned'>('all');
  const [draft, setDraft] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter((th) => {
      if (filter === 'pinned' && th.unreadCount === 0) return false;
      if (!q) return true;
      const last = th.messages[th.messages.length - 1]?.text ?? '';
      return th.name.toLowerCase().includes(q) || last.toLowerCase().includes(q);
    });
  }, [threads, query, filter]);

  const active = threads.find((th) => th.id === activeThreadId) ?? threads[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    addNoteMessage(active.id, draft);
    setDraft('');
  };

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
      </div>

      <div
        className="card enter-group enter-delay-1"
        style={{ padding: 0, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'minmax(240px, 300px) minmax(0, 1fr)', minHeight: 490 }}
      >
        <aside style={{ borderRight: '1px solid var(--border-subtle)', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)' }} />
            <input type="search" className="input" placeholder={t.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 34, borderRadius: 999 }} />
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter('all')}>{t.all}</button>
            <button type="button" className={`btn btn-sm ${filter === 'pinned' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter('pinned')}>{t.pinned}</button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
            {filtered.map((th) => {
              const last = th.messages[th.messages.length - 1];
              const isSel = active?.id === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => selectThread(th.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 9px',
                    borderRadius: 13,
                    border: 'none',
                    borderLeft: isSel ? '3px solid var(--accent-1)' : '3px solid transparent',
                    background: isSel ? 'var(--bg-inset)' : 'transparent',
                    textAlign: 'left',
                  }}
                >
                  {th.isMain ? (
                    <SpectraLogo size={36} showText={false} />
                  ) : (
                    <span style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${th.avatarGradient[0]}, ${th.avatarGradient[1]})`, color: '#fff', fontWeight: 700, fontSize: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {th.initials}
                    </span>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{th.name}</strong>
                      <span className="tabular" style={{ fontSize: 10.5, color: 'var(--fg-muted)' }}>{th.lastTime}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--fg-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>
                      {last?.text ?? ''}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {active && (
          <section style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 10 }}>
              {active.isMain ? (
                <SpectraLogo size={34} showText={false} />
              ) : (
                <span style={{ width: 34, height: 34, borderRadius: '50%', background: `linear-gradient(135deg, ${active.avatarGradient[0]}, ${active.avatarGradient[1]})`, color: '#fff', fontWeight: 700, fontSize: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  {active.initials}
                </span>
              )}
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{active.name}</div>
                <div style={{ fontSize: 11.5, color: active.active ? 'var(--status-success)' : 'var(--fg-muted)' }}>
                  {active.active ? t.online : t.offline}
                </div>
              </div>
            </div>

            <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
              {active.messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.sender === 'me' ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                    padding: '10px 14px',
                    borderRadius: 15,
                    background: m.sender === 'me' ? 'var(--accent-1)' : 'var(--bg-inset)',
                    color: m.sender === 'me' ? '#ffffff' : 'var(--fg-primary)',
                    fontSize: 13,
                  }}
                >
                  <div>{m.text}</div>
                  <div className="tabular" style={{ fontSize: 10, opacity: 0.72, marginTop: 5, textAlign: 'right' }}>{m.time}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} style={{ padding: '12px 16px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <button type="button" className="btn btn-ghost btn-sm" aria-label="Tag blocker" onClick={() => setDraft((d) => (d ? `${d} [Bloqueo]` : '[Bloqueo] '))}>
                <Paperclip size={15} />
              </button>
              <input className="input" placeholder={`${t.placeholder} ${active.name}...`} value={draft} onChange={(e) => setDraft(e.target.value)} style={{ borderRadius: 999 }} />
              <button type="button" className="btn btn-ghost btn-sm" aria-label="Checkmark" onClick={() => setDraft((d) => `${d} ✅`)}>
                <Smile size={15} />
              </button>
              <button type="submit" className="btn btn-accent" aria-label="Send" style={{ width: 38, height: 38, padding: 0, borderRadius: '50%' }} disabled={!draft.trim()}>
                <Send size={15} />
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
