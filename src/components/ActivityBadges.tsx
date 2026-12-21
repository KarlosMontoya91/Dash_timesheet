import {
  BookOpen,
  Briefcase,
  ClipboardList,
  Cpu,
  FolderKanban,
  HelpCircle,
  Sparkles,
  Wrench,
} from 'lucide-react';

export function CategoryIconBadge({ category }: { category: string }) {
  const configs: Record<string, { bg: string; color: string; icon: React.ReactNode }> = {
    Proyecto: { bg: 'var(--accent-1)', color: '#fff', icon: <FolderKanban size={13} /> },
    Mejoras: { bg: 'var(--accent-2)', color: '#fff', icon: <Sparkles size={13} /> },
    Capacitación: { bg: 'var(--accent-3)', color: '#141416', icon: <BookOpen size={13} /> },
    Asesoría: { bg: 'var(--accent-4)', color: '#141416', icon: <HelpCircle size={13} /> },
    Administrativo: { bg: '#52525b', color: '#fff', icon: <ClipboardList size={13} /> },
    Soporte: { bg: '#2563eb', color: '#fff', icon: <Wrench size={13} /> },
    Infraestructura: { bg: '#0891b2', color: '#fff', icon: <Cpu size={13} /> },
  };
  const cfg = configs[category] ?? { bg: 'var(--accent-1)', color: '#fff', icon: <Briefcase size={13} /> };
  return (
    <span
      aria-hidden="true"
      style={{
        width: 24,
        height: 24,
        borderRadius: 7,
        background: cfg.bg,
        color: cfg.color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {cfg.icon}
    </span>
  );
}
