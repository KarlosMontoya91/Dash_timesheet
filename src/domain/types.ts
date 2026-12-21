import type { PaletteId, ThemeMode } from '@/theme/palettes';
import type { Lang } from '@/i18n/translations';

export type PeriodFilter = '2026' | '2025' | '2024' | 'all';

export interface TimesheetEntry {
  id: string;
  day: string; // YYYY-MM-DD
  category: string; // Proyecto, Mejoras, Capacitación, Administrativo, Asesoría, ...
  activityType: string; // Construcción, Diseño, Pruebas, Documentación Técnica, Junta, ...
  dependency: string; // Secretaría de Administración, Secretaría de Economía, ...
  app: string; // Vía - Sistema de Diseño, SupplyHub 2.0, Convenio Marco, ...
  activity: string;
  hours: number;
  createdDate: string; // Fecha de elaboración YYYY-MM-DD
}

export interface UserProfile {
  id: string;
  displayName: string; // "Karlos Montoya"
  fullName: string; // "CARLOS ALONSO CRUZ MONTOYA"
  role: string;
  email: string;
  phone: string;
  location: string;
  memberSince: string;
  tier: 'Bronce' | 'Plata' | 'Senior';
  verified: boolean;
  avatarInitials: string;
}

export interface ProjectCard {
  id: string;
  appName: string;
  dependency: string;
  code: string;
  style: 'obsidian' | 'prism';
  paused: boolean;
  controls: {
    priority: boolean;
    trackGoal: boolean;
    reminders: boolean;
    aiAssist: boolean;
  };
}

export interface DepartmentItem {
  id: string;
  name: string;
  shortCode: string;
  active: boolean;
}

export type DeliverableStage = 'backlog' | 'analysis' | 'building' | 'testing' | 'done' | 'archived';

export interface DeliverableItem {
  id: string;
  title: string;
  app: string;
  dependency: string;
  category: string;
  estimatedHours: number;
  stage: DeliverableStage;
  progressPct: number;
  areaId: string;
  dueLabel: string;
  linkedCutId?: string;
  order: number;
}

export interface AreaTag {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  color: string;
}

export type CutStatus = 'draft' | 'review' | 'approved';

export interface CutLineItem {
  id: string;
  app: string;
  dependency: string;
  entriesCount: number;
  hours: number;
}

export interface TimesheetCut {
  id: string;
  code: string; // e.g. "TS-2026-12"
  title: string; // e.g. "Diciembre 2026"
  periodKey: string; // e.g. "2026-12"
  dependency: string;
  issuedDate: string;
  dueDate: string;
  status: CutStatus;
  initials: string;
  avatarColor: string;
  items: CutLineItem[];
  sourceDeliverableId?: string;
}

export interface DirectoryContact {
  id: string;
  name: string;
  handle: string;
  initials: string;
  type: 'Person' | 'Department';
  favourite: boolean;
  areaLabel: string;
  defaultApp: string;
  lastLoggedHours: number;
  lastLoggedLabel: string;
  avatarGradient: [string, string];
}

export interface NoteMessage {
  id: string;
  sender: 'me' | 'system';
  text: string;
  time: string;
}

export interface NoteThread {
  id: string;
  contactId?: string;
  appName?: string;
  name: string;
  initials: string;
  isMain?: boolean;
  active: boolean;
  unreadCount: number;
  lastTime: string;
  avatarGradient: [string, string];
  messages: NoteMessage[];
}

export interface WorkGoal {
  id: string;
  name: string;
  matchApp?: string;
  matchCategory?: string;
  matchType?: string;
  bonusHours: number; // Manual extra logged hours
  targetHours: number;
  targetDate: string;
  icon: 'layers' | 'code' | 'book' | 'file' | 'sparkles';
  accentIndex: 1 | 2 | 3 | 4;
}

export interface AutoHabitRule {
  id: string;
  titleEs: string;
  titleEn: string;
  descEs: string;
  descEn: string;
  enabled: boolean;
  icon: 'clock' | 'zap' | 'calendar';
}

export interface ConnectedTool {
  id: string;
  name: string;
  category: string;
  handle: string;
  primary: boolean;
  color: string;
}

export interface HabitOffer {
  id: string;
  titleEs: string;
  titleEn: string;
  badgeEs: string;
  badgeEn: string;
  descEs: string;
  descEn: string;
  activated: boolean;
  accentIndex: 1 | 2 | 3 | 4;
}

export interface MilestoneHistoryItem {
  id: string;
  titleEs: string;
  titleEn: string;
  date: string;
  hoursDelta: number;
}

export interface AppNotification {
  id: string;
  titleEs: string;
  titleEn: string;
  subEs: string;
  subEn: string;
  timeAgo: string;
  read: boolean;
  kind: 'log' | 'goal' | 'project' | 'report' | 'deliverable';
  route?: string;
}

export interface AppSettings {
  lang: Lang;
  period: PeriodFilter;
  dailyTargetHours: number;
  monthlyTargetHours: number;
  weekStartsOn: 'Monday' | 'Sunday';
  theme: ThemeMode;
  palette: PaletteId;
  reduceMotion: boolean;
}

export interface TimesheetState {
  version: number;
  loggedOut: boolean;
  introReplayKey: number;
  profile: UserProfile;
  settings: AppSettings;
  notificationPrefs: {
    dailyReminder: boolean;
    weeklySummary: boolean;
    deliverableUpdates: boolean;
    goalAlerts: boolean;
  };
  accessPrefs: {
    localEncryptionNote: boolean;
    autoBackup: boolean;
    phase2Ready: boolean;
    showCsvExport: boolean;
  };
  entries: TimesheetEntry[];
  projectCards: ProjectCard[];
  selectedProjectId: string;
  departments: DepartmentItem[];
  areas: AreaTag[];
  deliverables: DeliverableItem[];
  cuts: TimesheetCut[];
  contacts: DirectoryContact[];
  noteThreads: NoteThread[];
  activeThreadId: string;
  goals: WorkGoal[];
  autoHabitRules: AutoHabitRule[];
  connectedTools: ConnectedTool[];
  habitOffers: HabitOffer[];
  milestoneHistory: MilestoneHistoryItem[];
  notifications: AppNotification[];
}
