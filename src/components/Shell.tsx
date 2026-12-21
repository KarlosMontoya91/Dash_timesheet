import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  FileText,
  FolderKanban,
  Globe,
  HelpCircle,
  Layers,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sun,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { PALETTE_ORDER, PALETTES, type PaletteId, type ThemeMode } from '@/theme/palettes';
import { DICT, PALETTE_LABELS } from '@/i18n/translations';
import { getElementCenter, runLiquidReveal } from '@/motion/liquidReveal';
import { computePeriodSummary } from '@/domain/timesheet';
import { ProfileAvatarSvg, SpectraLogo } from './SpectraLogo';
import { GlobalSearchModal } from './GlobalSearchModal';
import { LogActivityModal } from './LogActivityModal';
import './Shell.css';

export interface ShellOutletContext {
  openLogModal: (opts?: { mode?: 'log' | 'import'; defaultDay?: string; defaultApp?: string }) => void;
}

interface ShellProps {
  children: (ctx: ShellOutletContext) => ReactNode;
}

export function Shell({ children }: ShellProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const profile = useTimesheetStore((s) => s.profile);
  const settings = useTimesheetStore((s) => s.settings);
  const loggedOut = useTimesheetStore((s) => s.loggedOut);
  const notifications = useTimesheetStore((s) => s.notifications);
  const entries = useTimesheetStore((s) => s.entries);
  const cuts = useTimesheetStore((s) => s.cuts);
  const introReplayKey = useTimesheetStore((s) => s.introReplayKey);

  const setLang = useTimesheetStore((s) => s.setLang);
  const setTheme = useTimesheetStore((s) => s.setTheme);
  const setPalette = useTimesheetStore((s) => s.setPalette);
  const setLoggedOut = useTimesheetStore((s) => s.setLoggedOut);
  const triggerIntroReplay = useTimesheetStore((s) => s.triggerIntroReplay);
  const markAllNotificationsRead = useTimesheetStore((s) => s.markAllNotificationsRead);
  const markNotificationRead = useTimesheetStore((s) => s.markNotificationRead);
  const resetSeedData = useTimesheetStore((s) => s.resetSeedData);

  const lang = settings.lang;
  const t = DICT[lang];

  const topNav = useMemo(
    () => [
      { label: t.nav.overview, path: '/overview' },
      { label: t.nav.activity, path: '/activity' },
      { label: t.nav.manage, path: '/manage' },
      { label: t.nav.program, path: '/program' },
      { label: t.nav.account, path: '/account' },
      { label: t.nav.reports, path: '/reports' },
    ],
    [t],
  );

  const railNav = useMemo(
    () => [
      { label: t.nav.overview, path: '/overview', icon: LayoutGrid },
      { label: t.nav.deals, path: '/deals', icon: TrendingUp },
      { label: t.nav.schedule, path: '/schedule', icon: Calendar },
      { label: t.nav.messages, path: '/messages', icon: Mail },
      { label: t.nav.invoices, path: '/invoices', icon: FileText },
      { label: t.nav.contacts, path: '/contacts', icon: Users },
      { label: t.nav.savings, path: '/savings', icon: Layers },
      { label: t.nav.settings, path: '/settings', icon: Settings },
    ],
    [t],
  );

  const [openPopover, setOpenPopover] = useState<'none' | 'palette' | 'notif' | 'alerts' | 'profile'>('none');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchReturnEl, setSearchReturnEl] = useState<HTMLElement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logModal, setLogModal] = useState<{
    open: boolean;
    mode: 'log' | 'import';
    defaultDay?: string;
    defaultApp?: string;
  }>({ open: false, mode: 'log' });

  const paletteBtnRef = useRef<HTMLButtonElement>(null);
  const topNavRef = useRef<HTMLElement>(null);
  const topLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dataset.theme = settings.theme;
    root.dataset.palette = settings.palette;
    root.dataset.motion = settings.reduceMotion ? 'reduced' : 'full';
  }, [lang, settings.theme, settings.palette, settings.reduceMotion]);

  useLayoutEffect(() => {
    const activeTop = topNav.find((item) => location.pathname === item.path);
    const linkEl = activeTop ? topLinkRefs.current[activeTop.path] : null;
    if (linkEl && topNavRef.current) {
      setIndicator({
        left: linkEl.offsetLeft,
        width: linkEl.offsetWidth,
        visible: true,
      });
    } else {
      setIndicator((prev) => ({ ...prev, visible: false }));
    }
  }, [location.pathname, lang, topNav]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchReturnEl(document.activeElement as HTMLElement | null);
        setOpenPopover('none');
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpenPopover('none');
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (openPopover === 'none') return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('[data-popover-root="true"]')) return;
      setOpenPopover('none');
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [openPopover]);

  const handleSwitchTheme = (nextTheme: ThemeMode, triggerEl: HTMLElement | null) => {
    if (settings.theme === nextTheme) return;
    runLiquidReveal(
      () => {
        document.documentElement.dataset.theme = nextTheme;
        setTheme(nextTheme);
      },
      getElementCenter(triggerEl),
      680,
    );
  };

  const handleSwitchPalette = (nextPalette: PaletteId, triggerEl?: HTMLElement | null) => {
    if (settings.palette === nextPalette) {
      setOpenPopover('none');
      return;
    }
    const origin = getElementCenter(triggerEl ?? paletteBtnRef.current);
    setOpenPopover('none');
    runLiquidReveal(
      () => {
        document.documentElement.dataset.palette = nextPalette;
        setPalette(nextPalette);
      },
      origin,
      780,
    );
  };

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const summary2026 = useMemo(
    () => computePeriodSummary(entries.filter((e) => e.day.startsWith('2026'))),
    [entries],
  );
  const latestMonthHours = useMemo(() => {
    const mk = summary2026.latestMonthKey;
    return Math.round(
      entries.filter((e) => e.day.startsWith(mk)).reduce((s, e) => s + e.hours, 0) * 10,
    ) / 10;
  }, [entries, summary2026.latestMonthKey]);
  const monthGoalPct = Math.round((latestMonthHours / Math.max(1, settings.monthlyTargetHours)) * 100);
  const reviewCuts = cuts.filter((c) => c.status === 'review').length;

  const currentPalette = PALETTES[settings.palette];
  const currentPaletteLabel = PALETTE_LABELS[lang][settings.palette];

  const openLogModal: ShellOutletContext['openLogModal'] = (opts) => {
    setLogModal({
      open: true,
      mode: opts?.mode ?? 'log',
      defaultDay: opts?.defaultDay,
      defaultApp: opts?.defaultApp,
    });
  };

  if (loggedOut) {
    return (
      <div className="spectra-viewport">
        <div
          className="spectra-shell"
          style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 16 }}
        >
          <SpectraLogo size={48} showText />
          <h1 className="page-title" style={{ marginTop: 8 }}>
            {t.header.signedOutTitle}
          </h1>
          <p className="page-subtitle" style={{ maxWidth: 440 }}>
            {t.header.signedOutDesc}
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => setLoggedOut(false)}>
              {t.header.signBackIn} {profile.displayName}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                resetSeedData();
                setLoggedOut(false);
              }}
            >
              {t.header.resetAndSignIn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="spectra-viewport">
      <div className="spectra-shell" key={`shell-${introReplayKey}`}>
        {/* Top Header */}
        <header className="spectra-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="header-pill util-icon-btn mobile-menu-btn"
              style={{ width: 42, height: 42 }}
              aria-label="Menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <button
              type="button"
              className="header-pill header-brand-pill"
              onClick={() => navigate('/overview')}
              aria-label="Spectra Timesheet"
            >
              <SpectraLogo size={30} />
            </button>
          </div>

          <nav className="header-pill header-nav-pill" ref={topNavRef} aria-label="Primary navigation">
            <span
              className="nav-sliding-pill"
              aria-hidden="true"
              style={{
                width: indicator.width,
                transform: `translateX(${indicator.left - 4}px)`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
            {topNav.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  ref={(el) => {
                    topLinkRefs.current[item.path] = el;
                  }}
                  className={`header-nav-link ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-right-group">
            {/* Language Switch Pill (ES default / EN) */}
            <div
              className="header-pill"
              style={{ padding: '4px', gap: 2, height: 42 }}
              role="group"
              aria-label={t.tooltips.language}
              title={t.tooltips.language}
            >
              <Globe size={13} style={{ marginLeft: 7, marginRight: 2, color: 'var(--fg-muted)' }} aria-hidden="true" />
              <button
                type="button"
                data-testid="lang-switch-es"
                aria-pressed={lang === 'es'}
                onClick={() => setLang('es')}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '5px 9px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  background: lang === 'es' ? 'var(--bg-pill-active)' : 'transparent',
                  color: lang === 'es' ? 'var(--fg-pill-active)' : 'var(--fg-muted)',
                  transition: 'all 160ms ease',
                }}
              >
                ES
              </button>
              <button
                type="button"
                data-testid="lang-switch-en"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '5px 9px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  background: lang === 'en' ? 'var(--bg-pill-active)' : 'transparent',
                  color: lang === 'en' ? 'var(--fg-pill-active)' : 'var(--fg-muted)',
                  transition: 'all 160ms ease',
                }}
              >
                EN
              </button>
            </div>

            {/* Utility Pill */}
            <div className="header-pill header-utils-pill" data-popover-root="true">
              <button
                type="button"
                className="util-icon-btn"
                aria-label={t.tooltips.search}
                title={t.tooltips.search}
                onClick={(e) => {
                  setSearchReturnEl(e.currentTarget);
                  setOpenPopover('none');
                  setSearchOpen(true);
                }}
              >
                <Search size={16} />
              </button>

              <div className="header-popover-wrap">
                <button
                  type="button"
                  className="util-icon-btn"
                  aria-label={t.tooltips.notifications}
                  title={t.tooltips.notifications}
                  aria-expanded={openPopover === 'notif'}
                  onClick={() => setOpenPopover((p) => (p === 'notif' ? 'none' : 'notif'))}
                >
                  <Bell size={16} />
                  {unreadNotifs > 0 && <span className="unread-dot" />}
                </button>

                {openPopover === 'notif' && (
                  <div className="popover-card notif-popover" role="region" aria-label={t.header.notifications}>
                    <div className="popover-head">
                      <span className="popover-title">{t.header.notifications}</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--accent-1)', padding: '3px 6px' }}
                        onClick={markAllNotificationsRead}
                      >
                        {t.header.markAllRead}
                      </button>
                    </div>
                    <div className="notif-list">
                      {notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          className="notif-item"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setOpenPopover('none');
                            if (n.route) navigate(n.route);
                          }}
                        >
                          <span className="notif-icon" style={{ color: 'var(--accent-1)' }}>
                            {n.kind === 'project' ? <FolderKanban size={14} /> : <Clock size={14} />}
                          </span>
                          <span className="notif-body">
                            <span className="notif-title-row">
                              <span className="notif-item-title">{lang === 'es' ? n.titleEs : n.titleEn}</span>
                              {!n.read && (
                                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent-1)', flexShrink: 0 }} />
                              )}
                            </span>
                            <span className="notif-item-sub" style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {lang === 'es' ? n.subEs : n.subEn}
                              </span>
                              <span className="notif-time">{n.timeAgo}</span>
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="notif-footer-btn"
                      onClick={() => {
                        setOpenPopover('none');
                        navigate('/activity');
                      }}
                    >
                      {t.header.viewAllActivity} <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div className="header-popover-wrap">
                <button
                  type="button"
                  className="util-icon-btn"
                  aria-label={t.tooltips.alerts}
                  title={t.tooltips.alerts}
                  aria-expanded={openPopover === 'alerts'}
                  onClick={() => setOpenPopover((p) => (p === 'alerts' ? 'none' : 'alerts'))}
                >
                  <AlertCircle size={16} />
                </button>

                {openPopover === 'alerts' && (
                  <div className="popover-card notif-popover" role="region" aria-label={t.header.alertsTitle}>
                    <div className="popover-head">
                      <span className="popover-title">{t.header.alertsTitle}</span>
                      <span className="badge" style={{ background: 'var(--accent-1)', color: '#fff', padding: '2px 8px' }}>
                        3
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <div className="alert-row">
                        <span className="notif-icon" style={{ color: 'var(--accent-1)' }}><Clock size={14} /></span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="notif-item-title">
                            {lang === 'es' ? `${monthGoalPct}% de tu meta mensual` : `${monthGoalPct}% of monthly target`}
                          </div>
                          <div className="notif-item-sub">
                            {latestMonthHours} h / {settings.monthlyTargetHours} h ({summary2026.latestMonthKey})
                          </div>
                        </div>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => { setOpenPopover('none'); openLogModal({ mode: 'log' }); }}>
                          {lang === 'es' ? 'Registrar' : 'Log'}
                        </button>
                      </div>

                      <div className="alert-row">
                        <span className="notif-icon" style={{ color: 'var(--status-warning)' }}><FileText size={14} /></span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="notif-item-title">
                            {lang === 'es' ? `${reviewCuts} cortes en revisión` : `${reviewCuts} sheets in review`}
                          </div>
                          <div className="notif-item-sub">
                            {lang === 'es' ? 'Revisa o imprime tus hojas mensuales.' : 'Review or print monthly summaries.'}
                          </div>
                        </div>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setOpenPopover('none'); navigate('/invoices'); }}>
                          {lang === 'es' ? 'Ver' : 'View'}
                        </button>
                      </div>

                      <div className="alert-row">
                        <span className="notif-icon" style={{ color: 'var(--status-success)' }}><Check size={14} /></span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="notif-item-title">
                            {lang === 'es' ? `Puntualidad: ${summary2026.sameDayRatePct}% el mismo día` : `Same-day logging: ${summary2026.sameDayRatePct}%`}
                          </div>
                          <div className="notif-item-sub">
                            {lang === 'es' ? 'Ajusta tu meta o importa otro CSV.' : 'Tune goals or import a new CSV.'}
                          </div>
                        </div>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setOpenPopover('none'); openLogModal({ mode: 'import' }); }}>
                          CSV
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Pill */}
            <div className="header-popover-wrap" data-popover-root="true">
              <button
                type="button"
                className="header-pill header-profile-pill"
                aria-label={t.tooltips.accountMenu}
                aria-expanded={openPopover === 'profile'}
                onClick={() => setOpenPopover((p) => (p === 'profile' ? 'none' : 'profile'))}
              >
                <ProfileAvatarSvg size={32} />
                <span className="profile-meta">
                  <span className="profile-name">{profile.displayName}</span>
                  <span className="profile-email">{profile.email}</span>
                </span>
                <ChevronDown size={14} style={{ color: 'var(--fg-muted)' }} />
              </button>

              {openPopover === 'profile' && (
                <div className="popover-card profile-popover" role="menu">
                  <div className="profile-popover-head">
                    <ProfileAvatarSvg size={34} />
                    <div style={{ minWidth: 0 }}>
                      <div className="profile-name">{profile.displayName}</div>
                      <div className="profile-email">{profile.role}</div>
                    </div>
                  </div>
                  <button type="button" role="menuitem" className="profile-menu-btn" onClick={() => { setOpenPopover('none'); navigate('/account'); }}>
                    <User size={15} /> {t.header.myAccount}
                  </button>
                  <button type="button" role="menuitem" className="profile-menu-btn" onClick={() => { setOpenPopover('none'); navigate('/settings'); }}>
                    <Settings size={15} /> {t.header.settings}
                  </button>
                  <button type="button" role="menuitem" className="profile-menu-btn" onClick={() => { setOpenPopover('none'); navigate('/help'); }}>
                    <HelpCircle size={15} /> {t.header.helpCenter}
                  </button>
                  <button type="button" role="menuitem" className="profile-menu-btn" onClick={() => { setOpenPopover('none'); triggerIntroReplay(); }}>
                    <RotateCcw size={15} /> {t.header.replayIntro}
                  </button>
                  <button type="button" role="menuitem" className="profile-menu-btn is-danger" onClick={() => { setOpenPopover('none'); setLoggedOut(true); }}>
                    <LogOut size={15} /> {t.header.logout}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, zIndex: 55 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[...topNav, ...railNav.filter((r) => r.path !== '/overview'), { label: t.nav.help, path: '/help' }].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`btn btn-sm ${location.pathname === item.path ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
              <button type="button" className={`btn btn-sm ${settings.theme === 'light' ? 'btn-primary' : 'btn-secondary'}`} onClick={(e) => handleSwitchTheme('light', e.currentTarget)}>
                <Sun size={14} /> {t.tooltips.lightMode}
              </button>
              <button type="button" className={`btn btn-sm ${settings.theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`} onClick={(e) => handleSwitchTheme('dark', e.currentTarget)}>
                <Moon size={14} /> {t.tooltips.darkMode}
              </button>
              {PALETTE_ORDER.map((pid) => (
                <button key={pid} type="button" className={`btn btn-sm ${settings.palette === pid ? 'btn-primary' : 'btn-secondary'}`} onClick={(e) => handleSwitchPalette(pid, e.currentTarget)}>
                  {PALETTES[pid].name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="spectra-body">
          <aside className="spectra-rail" aria-label="Sidebar">
            <div className="rail-pill" role="group" aria-label="Theme">
              <button
                type="button"
                className={`rail-btn ${settings.theme === 'light' ? 'is-active' : ''}`}
                aria-label={t.tooltips.lightMode}
                aria-pressed={settings.theme === 'light'}
                onClick={(e) => handleSwitchTheme('light', e.currentTarget)}
              >
                <Sun size={15} />
                <span className="rail-tooltip">{t.tooltips.lightMode}</span>
              </button>
              <button
                type="button"
                className={`rail-btn ${settings.theme === 'dark' ? 'is-active' : ''}`}
                aria-label={t.tooltips.darkMode}
                aria-pressed={settings.theme === 'dark'}
                onClick={(e) => handleSwitchTheme('dark', e.currentTarget)}
              >
                <Moon size={15} />
                <span className="rail-tooltip">{t.tooltips.darkMode}</span>
              </button>
            </div>

            <div style={{ position: 'relative' }} data-popover-root="true">
              <div className="rail-pill">
                <button
                  ref={paletteBtnRef}
                  type="button"
                  className="rail-btn"
                  aria-label={t.tooltips.palette}
                  aria-expanded={openPopover === 'palette'}
                  onClick={() => setOpenPopover((p) => (p === 'palette' ? 'none' : 'palette'))}
                >
                  <span className="palette-quad-icon" aria-hidden="true">
                    {currentPalette.colors.map((hex, i) => (
                      <span key={i} className="palette-quad-dot" style={{ background: hex }} />
                    ))}
                  </span>
                  <span className="rail-tooltip">
                    {lang === 'es' ? `Paleta · ${currentPaletteLabel.name}` : `Palette · ${currentPaletteLabel.name}`}
                  </span>
                </button>
              </div>

              {openPopover === 'palette' && (
                <div className="popover-card palette-popover" role="menu" aria-label={t.header.colourPalette}>
                  <div className="palette-popover-title">{t.header.colourPalette}</div>
                  {PALETTE_ORDER.map((pid) => {
                    const def = PALETTES[pid];
                    const lbl = PALETTE_LABELS[lang][pid];
                    const selected = settings.palette === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        className={`palette-option ${selected ? 'is-selected' : ''}`}
                        onClick={() => handleSwitchPalette(pid, paletteBtnRef.current)}
                      >
                        <span className="palette-swatches" aria-hidden="true">
                          {def.colors.map((hex, idx) => (
                            <span key={idx} className="palette-swatch-dot" style={{ background: hex }} />
                          ))}
                        </span>
                        <span className="palette-opt-copy">
                          <span className="palette-opt-name">{lbl.name}</span>
                          <span className="palette-opt-desc">{lbl.desc}</span>
                        </span>
                        {selected && <Check size={14} style={{ color: 'var(--fg-primary)', flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <nav className="rail-pill" aria-label="Workspace sections">
              {railNav.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`rail-btn ${active ? 'is-active' : ''}`}
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={16} />
                    <span className="rail-tooltip">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="rail-pill">
              <Link to="/help" className={`rail-btn ${location.pathname === '/help' ? 'is-active' : ''}`} aria-label={t.nav.help}>
                <HelpCircle size={16} />
                <span className="rail-tooltip">{t.nav.help}</span>
              </Link>
              <button type="button" className="rail-btn" aria-label={t.nav.logout} onClick={() => setLoggedOut(true)}>
                <LogOut size={16} />
                <span className="rail-tooltip">{t.nav.logout}</span>
              </button>
            </div>
          </aside>

          <main className="spectra-main" id="main-content">
            {children({ openLogModal })}
          </main>
        </div>

        {/* Mobile Bottom Bar */}
        <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
          {[
            { label: t.nav.overview, path: '/overview', icon: LayoutGrid },
            { label: t.nav.schedule, path: '/schedule', icon: Calendar },
            { label: t.nav.activity, path: '/activity', icon: Clock },
            { label: t.nav.deals, path: '/deals', icon: TrendingUp },
            { label: t.nav.settings, path: '/settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} className={`rail-btn ${active ? 'is-active' : ''}`} aria-label={item.label}>
                <Icon size={17} />
              </Link>
            );
          })}
        </nav>

        <GlobalSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onOpenModal={(mode) => openLogModal({ mode })}
          returnFocusTo={searchReturnEl}
        />

        <LogActivityModal
          open={logModal.open}
          mode={logModal.mode}
          defaultDay={logModal.defaultDay}
          defaultApp={logModal.defaultApp}
          onClose={() => setLogModal((p) => ({ ...p, open: false }))}
        />
      </div>
    </div>
  );
}
