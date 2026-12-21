import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  FileText,
  FolderKanban,
  LayoutGrid,
  Plus,
  Search,
  Upload,
  User,
} from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, formatHours, translateCategory } from '@/i18n/translations';

interface SearchEntry {
  id: string;
  group: 'actions' | 'pages' | 'projects' | 'activities' | 'people';
  title: string;
  subtitle: string;
  icon: 'log' | 'import' | 'board' | 'page' | 'project' | 'entry' | 'person';
  onSelect: () => void;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onOpenModal: (mode: 'log' | 'import') => void;
  returnFocusTo?: HTMLElement | null;
}

export function GlobalSearchModal({ open, onClose, onOpenModal, returnFocusTo }: GlobalSearchModalProps) {
  const navigate = useNavigate();
  const lang = useTimesheetStore((s) => s.settings.lang);
  const entries = useTimesheetStore((s) => s.entries);
  const projectCards = useTimesheetStore((s) => s.projectCards);
  const contacts = useTimesheetStore((s) => s.contacts);
  const t = DICT[lang];

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (returnFocusTo) {
      returnFocusTo.focus();
    }
  }, [open, returnFocusTo]);

  const list = useMemo<SearchEntry[]>(() => {
    const pages = [
      { title: t.nav.overview, path: '/overview' },
      { title: t.nav.activity, path: '/activity' },
      { title: t.nav.manage, path: '/manage' },
      { title: t.nav.program, path: '/program' },
      { title: t.nav.account, path: '/account' },
      { title: t.nav.reports, path: '/reports' },
      { title: t.nav.deals, path: '/deals' },
      { title: t.nav.schedule, path: '/schedule' },
      { title: t.nav.messages, path: '/messages' },
      { title: t.nav.invoices, path: '/invoices' },
      { title: t.nav.contacts, path: '/contacts' },
      { title: t.nav.savings, path: '/savings' },
      { title: t.nav.settings, path: '/settings' },
      { title: t.nav.help, path: '/help' },
    ];

    const all: SearchEntry[] = [
      {
        id: 'act-log',
        group: 'actions',
        title: t.spotlight.logActivity,
        subtitle: t.spotlight.quickAction,
        icon: 'log',
        onSelect: () => {
          onClose();
          onOpenModal('log');
        },
      },
      {
        id: 'act-imp',
        group: 'actions',
        title: t.spotlight.importCsv,
        subtitle: t.spotlight.quickAction,
        icon: 'import',
        onSelect: () => {
          onClose();
          onOpenModal('import');
        },
      },
      {
        id: 'act-board',
        group: 'actions',
        title: t.spotlight.newDeliverable,
        subtitle: t.spotlight.quickAction,
        icon: 'board',
        onSelect: () => {
          onClose();
          navigate('/deals');
        },
      },
      ...pages.map((p) => ({
        id: `pg-${p.path}`,
        group: 'pages' as const,
        title: p.title,
        subtitle: t.spotlight.goToPage,
        icon: 'page' as const,
        onSelect: () => {
          onClose();
          navigate(p.path);
        },
      })),
      ...projectCards.map((p) => ({
        id: `pr-${p.id}`,
        group: 'projects' as const,
        title: p.appName,
        subtitle: p.dependency,
        icon: 'project' as const,
        onSelect: () => {
          onClose();
          navigate(`/activity?q=${encodeURIComponent(p.appName)}`);
        },
      })),
      ...contacts.slice(0, 6).map((c) => ({
        id: `ct-${c.id}`,
        group: 'people' as const,
        title: c.name,
        subtitle: c.areaLabel,
        icon: 'person' as const,
        onSelect: () => {
          onClose();
          navigate(`/contacts?selected=${c.id}`);
        },
      })),
      ...entries.slice(0, 12).map((e) => ({
        id: `en-${e.id}`,
        group: 'activities' as const,
        title: e.activity,
        subtitle: `${e.day} · ${formatHours(e.hours)} · ${translateCategory(e.category, lang)}`,
        icon: 'entry' as const,
        onSelect: () => {
          onClose();
          navigate(`/activity?q=${encodeURIComponent(e.activity.slice(0, 24))}`);
        },
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (i) => i.title.toLowerCase().includes(q) || i.subtitle.toLowerCase().includes(q),
    );
  }, [query, t, lang, projectCards, contacts, entries, navigate, onClose, onOpenModal]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const groups: Array<{ key: SearchEntry['group']; label: string }> = [
    { key: 'actions', label: t.spotlight.actions },
    { key: 'pages', label: t.spotlight.pages },
    { key: 'projects', label: t.spotlight.projects },
    { key: 'activities', label: t.spotlight.activities },
    { key: 'people', label: t.spotlight.people },
  ];

  const grouped = groups
    .map((g) => ({ ...g, items: list.filter((i) => i.group === g.key) }))
    .filter((g) => g.items.length > 0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (list.length ? (prev + 1) % list.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (list.length ? (prev - 1 + list.length) % list.length : 0));
    } else if (e.key === 'Enter' && list[activeIndex]) {
      e.preventDefault();
      list[activeIndex].onSelect();
    }
  };

  const renderIcon = (icon: SearchEntry['icon']) => {
    switch (icon) {
      case 'log': return <Clock size={14} />;
      case 'import': return <Upload size={14} />;
      case 'board': return <Plus size={14} />;
      case 'project': return <FolderKanban size={14} />;
      case 'person': return <User size={14} />;
      case 'entry': return <FileText size={14} />;
      default: return <LayoutGrid size={14} />;
    }
  };

  let flatIdx = -1;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.tooltips.search}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="spotlight-panel">
        <div className="spotlight-input-row">
          <Search size={16} className="spotlight-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="spotlight-input"
            placeholder={t.spotlight.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.spotlight.placeholder}
          />
          <button type="button" className="spotlight-esc" onClick={onClose}>
            esc
          </button>
        </div>

        <div className="spotlight-results" role="listbox">
          {grouped.length === 0 ? (
            <div className="spotlight-empty">
              <FileText size={20} aria-hidden="true" />
              <p>
                {t.spotlight.noMatches} &ldquo;{query}&rdquo;
              </p>
            </div>
          ) : (
            grouped.map((g) => (
              <div key={g.key} className="spotlight-group">
                <div className="spotlight-group-label">{g.label}</div>
                {g.items.map((item) => {
                  flatIdx += 1;
                  const idx = flatIdx;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      className={`spotlight-item ${isActive ? 'is-active' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.onSelect}
                    >
                      <span className="spotlight-item-icon">{renderIcon(item.icon)}</span>
                      <span className="spotlight-item-copy">
                        <span className="spotlight-item-title">{item.title}</span>
                        <span className="spotlight-item-sub">{item.subtitle}</span>
                      </span>
                      {isActive && <ArrowRight size={14} className="spotlight-arrow" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="spotlight-footer">
          <span><kbd>↑</kbd> <kbd>↓</kbd> {t.spotlight.toMove}</span>
          <span><kbd>↵</kbd> {t.spotlight.toOpen}</span>
          <span><kbd>Ctrl</kbd> <kbd>K</kbd> {t.spotlight.anywhere}</span>
        </div>
      </div>
    </div>
  );
}
