import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createSeedState, STORE_VERSION } from '@/fixtures/seedData';
import type {
  AppSettings,
  DeliverableItem,
  DeliverableStage,
  PeriodFilter,
  ProjectCard,
  TimesheetCut,
  TimesheetEntry,
  TimesheetState,
  UserProfile,
  WorkGoal,
} from '@/domain/types';
import type { PaletteId, ThemeMode } from '@/theme/palettes';
import type { Lang } from '@/i18n/translations';

export const STORAGE_KEY = 'spectra-timesheet-store-v1';

interface LogEntryInput {
  day: string;
  category: string;
  activityType: string;
  dependency: string;
  app: string;
  activity: string;
  hours: number;
}

export interface TimesheetActions {
  // Appearance & Language
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: PaletteId) => void;
  setPeriod: (period: PeriodFilter) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  triggerIntroReplay: () => void;
  setLoggedOut: (loggedOut: boolean) => void;
  resetSeedData: () => void;

  // Profile & Tools
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateNotificationPrefs: (patch: Partial<TimesheetState['notificationPrefs']>) => void;
  updateAccessPrefs: (patch: Partial<TimesheetState['accessPrefs']>) => void;
  addConnectedTool: (name: string, category: string, handle: string) => void;
  setPrimaryTool: (toolId: string) => void;
  removeConnectedTool: (toolId: string) => void;

  // Timesheet Core Entries + CSV Import
  logEntry: (input: LogEntryInput) => TimesheetEntry;
  deleteEntry: (entryId: string) => void;
  importCsvEntries: (newEntries: TimesheetEntry[], mode: 'replace' | 'merge') => number;

  // Projects & Departments (Manage)
  selectProject: (projectId: string) => void;
  toggleProjectPause: (projectId: string) => void;
  toggleProjectControl: (projectId: string, key: keyof ProjectCard['controls']) => void;
  addProjectCard: (appName: string, dependency: string, style: ProjectCard['style']) => void;
  toggleDepartmentActive: (depId: string) => void;

  // Deliverables Kanban -> Auto-draft Cut
  addDeliverable: (input: Omit<DeliverableItem, 'id' | 'order' | 'progressPct'>) => void;
  moveDeliverableStage: (id: string, stage: DeliverableStage, targetIndex?: number) => { linkedCutId?: string };
  updateDeliverable: (id: string, patch: Partial<DeliverableItem>) => void;

  // Monthly Cuts (Sheets)
  createCut: (title: string, periodKey: string, dependency: string, items: TimesheetCut['items']) => TimesheetCut;
  setCutStatus: (cutId: string, status: TimesheetCut['status']) => void;

  // Contacts & Project Notes
  toggleFavouriteContact: (contactId: string) => void;
  addContact: (name: string, handle: string, type: 'Person' | 'Department', areaLabel: string, defaultApp: string) => void;
  quickLogContactSession: (contactId: string, hours: number, activityType: string) => { ok: boolean; error?: string };
  openThreadForContact: (contactId: string) => string;
  selectThread: (threadId: string) => void;
  addNoteMessage: (threadId: string, text: string) => void;

  // Goals & Habits
  addGoal: (name: string, targetHours: number, targetDate: string, icon: WorkGoal['icon']) => void;
  addGoalHours: (goalId: string, hours: number) => void;
  toggleAutoHabitRule: (ruleId: string) => void;
  toggleHabitOffer: (offerId: string) => void;
  addMilestoneRecord: (titleEs: string, titleEn: string, hoursDelta: number) => void;

  // Notifications
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
}

export type TimesheetStore = TimesheetState & TimesheetActions;

const STAGE_PROGRESS: Record<DeliverableStage, number> = {
  backlog: 15,
  analysis: 35,
  building: 65,
  testing: 85,
  done: 100,
  archived: 0,
};

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || 'TS';
}

export const useTimesheetStore = create<TimesheetStore>()(
  persist(
    (set, get) => ({
      ...createSeedState(),

      setLang: (lang) => set((s) => ({ settings: { ...s.settings, lang } })),
      setTheme: (theme) => set((s) => ({ settings: { ...s.settings, theme } })),
      setPalette: (palette) => set((s) => ({ settings: { ...s.settings, palette } })),
      setPeriod: (period) => set((s) => ({ settings: { ...s.settings, period } })),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      triggerIntroReplay: () => set((s) => ({ introReplayKey: s.introReplayKey + 1 })),
      setLoggedOut: (loggedOut) => set({ loggedOut }),
      resetSeedData: () => {
        const fresh = createSeedState();
        set({ ...fresh, introReplayKey: get().introReplayKey + 1 });
      },

      updateProfile: (patch) =>
        set((s) => ({
          profile: {
            ...s.profile,
            ...patch,
            avatarInitials: patch.displayName ? initialsFrom(patch.displayName) : s.profile.avatarInitials,
          },
        })),

      updateNotificationPrefs: (patch) =>
        set((s) => ({ notificationPrefs: { ...s.notificationPrefs, ...patch } })),

      updateAccessPrefs: (patch) =>
        set((s) => ({ accessPrefs: { ...s.accessPrefs, ...patch } })),

      addConnectedTool: (name, category, handle) =>
        set((s) => ({
          connectedTools: [
            ...s.connectedTools,
            {
              id: `tl-${Date.now()}`,
              name: name.trim(),
              category: category.trim() || 'Productividad',
              handle: handle.trim() || 'Conectado',
              primary: s.connectedTools.length === 0,
              color: '#8a4df0',
            },
          ],
        })),

      setPrimaryTool: (toolId) =>
        set((s) => ({
          connectedTools: s.connectedTools.map((t) => ({ ...t, primary: t.id === toolId })),
        })),

      removeConnectedTool: (toolId) =>
        set((s) => ({
          connectedTools: s.connectedTools.filter((t) => t.id !== toolId),
        })),

      logEntry: (input) => {
        const cleanHours = Math.max(0.5, Math.round(input.hours * 10) / 10);
        const entry: TimesheetEntry = {
          id: `ts-new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          day: input.day || todayIso(),
          category: input.category || 'Proyecto',
          activityType: input.activityType || 'Construcción',
          dependency: input.dependency || 'No Aplica',
          app: input.app || 'No Aplica',
          activity: input.activity.trim(),
          hours: cleanHours,
          createdDate: todayIso(),
        };

        set((s) => ({
          entries: [entry, ...s.entries].sort((a, b) => b.day.localeCompare(a.day)),
          notifications: [
            {
              id: `n-${entry.id}`,
              titleEs: `Actividad registrada (${cleanHours} h)`,
              titleEn: `Activity logged (${cleanHours} h)`,
              subEs: `${entry.activity} · ${entry.app === 'No Aplica' ? entry.category : entry.app}`,
              subEn: `${entry.activity} · ${entry.app === 'No Aplica' ? entry.category : entry.app}`,
              timeAgo: 'Ahora',
              read: false,
              kind: 'log',
              route: '/activity',
            },
            ...s.notifications,
          ],
        }));

        return entry;
      },

      deleteEntry: (entryId) =>
        set((s) => ({
          entries: s.entries.filter((e) => e.id !== entryId),
        })),

      importCsvEntries: (newEntries, mode) => {
        if (newEntries.length === 0) return 0;
        set((s) => {
          const merged =
            mode === 'replace'
              ? newEntries
              : [...newEntries, ...s.entries].sort((a, b) => b.day.localeCompare(a.day));
          return {
            entries: merged,
            notifications: [
              {
                id: `n-csv-${Date.now()}`,
                titleEs: `CSV importado (${newEntries.length} registros)`,
                titleEn: `CSV imported (${newEntries.length} entries)`,
                subEs: mode === 'replace' ? 'Se reemplazó el histórico con el nuevo archivo.' : 'Se fusionaron los registros con tu bitácora.',
                subEn: mode === 'replace' ? 'Replaced dataset with imported CSV.' : 'Merged entries into your activity log.',
                timeAgo: 'Ahora',
                read: false,
                kind: 'report',
                route: '/overview',
              },
              ...s.notifications,
            ],
          };
        });
        return newEntries.length;
      },

      selectProject: (projectId) => set({ selectedProjectId: projectId }),
      toggleProjectPause: (projectId) =>
        set((s) => ({
          projectCards: s.projectCards.map((p) => (p.id === projectId ? { ...p, paused: !p.paused } : p)),
        })),
      toggleProjectControl: (projectId, key) =>
        set((s) => ({
          projectCards: s.projectCards.map((p) =>
            p.id === projectId ? { ...p, controls: { ...p.controls, [key]: !p.controls[key] } } : p,
          ),
        })),
      addProjectCard: (appName, dependency, style) =>
        set((s) => {
          const id = `proj-${Date.now()}`;
          const card: ProjectCard = {
            id,
            appName: appName.trim(),
            dependency: dependency.trim() || 'Secretaría de Administración',
            code: initialsFrom(appName) + '-26',
            style,
            paused: false,
            controls: { priority: true, trackGoal: true, reminders: true, aiAssist: true },
          };
          return { projectCards: [...s.projectCards, card], selectedProjectId: id };
        }),
      toggleDepartmentActive: (depId) =>
        set((s) => ({
          departments: s.departments.map((d) => (d.id === depId ? { ...d, active: !d.active } : d)),
        })),

      addDeliverable: (input) =>
        set((s) => {
          const colCount = s.deliverables.filter((d) => d.stage === input.stage).length;
          return {
            deliverables: [
              ...s.deliverables,
              {
                ...input,
                id: `del-${Date.now()}`,
                progressPct: STAGE_PROGRESS[input.stage],
                order: colCount,
              },
            ],
          };
        }),

      updateDeliverable: (id, patch) =>
        set((s) => ({
          deliverables: s.deliverables.map((d) => (d.id === id ? { ...d, ...patch } : d)),
        })),

      moveDeliverableStage: (id, stage, targetIndex) => {
        const state = get();
        const item = state.deliverables.find((d) => d.id === id);
        if (!item) return {};

        let linkedCutId = item.linkedCutId;
        let nextCuts = state.cuts;
        let nextNotifications = state.notifications;

        if (stage === 'done') {
          const existing = state.cuts.find((c) => c.sourceDeliverableId === item.id || c.id === linkedCutId);
          if (existing) {
            linkedCutId = existing.id;
          } else {
            const cutId = `cut-del-${item.id}`;
            const newCut: TimesheetCut = {
              id: cutId,
              code: `ENT-${String(state.cuts.length + 1).padStart(3, '0')}`,
              title: item.title,
              periodKey: todayIso().slice(0, 7),
              dependency: item.dependency,
              issuedDate: todayIso(),
              dueDate: todayIso(),
              status: 'draft',
              initials: initialsFrom(item.app),
              avatarColor: '#8a4df0',
              sourceDeliverableId: item.id,
              items: [
                {
                  id: `cli-${item.id}`,
                  app: item.app,
                  dependency: item.dependency,
                  entriesCount: 1,
                  hours: item.estimatedHours,
                },
              ],
            };
            linkedCutId = cutId;
            nextCuts = [newCut, ...state.cuts];
            nextNotifications = [
              {
                id: `n-del-${item.id}-${Date.now()}`,
                titleEs: `Entregable completado: ${item.title}`,
                titleEn: `Deliverable completed: ${item.title}`,
                subEs: `Se creó borrador ${newCut.code} (${item.estimatedHours} h) en Cortes.`,
                subEn: `Draft sheet ${newCut.code} (${item.estimatedHours} h) created in Sheets.`,
                timeAgo: 'Ahora',
                read: false,
                kind: 'deliverable',
                route: '/invoices',
              },
              ...state.notifications,
            ];
          }
        }

        const others = state.deliverables.filter((d) => d.id !== id);
        const col = others.filter((d) => d.stage === stage).sort((a, b) => a.order - b.order);
        const updated: DeliverableItem = {
          ...item,
          stage,
          progressPct: STAGE_PROGRESS[stage],
          linkedCutId,
        };
        const idx = typeof targetIndex === 'number' ? Math.max(0, Math.min(targetIndex, col.length)) : col.length;
        col.splice(idx, 0, updated);

        set({
          deliverables: [...others.filter((d) => d.stage !== stage), ...col.map((d, i) => ({ ...d, order: i }))],
          cuts: nextCuts,
          notifications: nextNotifications,
        });

        return { linkedCutId };
      },

      createCut: (title, periodKey, dependency, items) => {
        const cut: TimesheetCut = {
          id: `cut-${Date.now()}`,
          code: `TS-${periodKey || todayIso().slice(0, 7)}`,
          title: title.trim(),
          periodKey: periodKey || todayIso().slice(0, 7),
          dependency: dependency.trim() || 'Secretaría de Administración',
          issuedDate: todayIso(),
          dueDate: todayIso(),
          status: 'draft',
          initials: initialsFrom(title),
          avatarColor: '#c82379',
          items,
        };
        set((s) => ({ cuts: [cut, ...s.cuts] }));
        return cut;
      },

      setCutStatus: (cutId, status) =>
        set((s) => ({
          cuts: s.cuts.map((c) => (c.id === cutId ? { ...c, status } : c)),
        })),

      toggleFavouriteContact: (contactId) =>
        set((s) => ({
          contacts: s.contacts.map((c) => (c.id === contactId ? { ...c, favourite: !c.favourite } : c)),
        })),

      addContact: (name, handle, type, areaLabel, defaultApp) =>
        set((s) => ({
          contacts: [
            ...s.contacts,
            {
              id: `ct-${Date.now()}`,
              name: name.trim(),
              handle: handle.trim() || name.trim().toLowerCase().replace(/\s+/g, '.'),
              initials: initialsFrom(name),
              type,
              favourite: false,
              areaLabel: areaLabel.trim() || 'Área Institucional',
              defaultApp: defaultApp.trim() || 'No Aplica',
              lastLoggedHours: 0,
              lastLoggedLabel: 'Sin sesiones aún',
              avatarGradient: ['#8a4df0', '#c82379'],
            },
          ],
        })),

      quickLogContactSession: (contactId, hours, activityType) => {
        const state = get();
        const contact = state.contacts.find((c) => c.id === contactId);
        if (!contact) return { ok: false, error: 'Contacto no encontrado.' };
        if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
          return { ok: false, error: 'Ingresa entre 0.5 y 24 horas.' };
        }
        get().logEntry({
          day: todayIso(),
          category: activityType === 'Apoyo a otros departamentos o colaboradores' ? 'Asesoría' : 'Proyecto',
          activityType,
          dependency: contact.type === 'Department' ? contact.name : contact.areaLabel,
          app: contact.defaultApp,
          activity: `Sesión con ${contact.name} (${activityType})`,
          hours,
        });
        set((s) => ({
          contacts: s.contacts.map((c) =>
            c.id === contactId
              ? { ...c, lastLoggedHours: hours, lastLoggedLabel: `${hours} h · Hoy` }
              : c,
          ),
        }));
        return { ok: true };
      },

      openThreadForContact: (contactId) => {
        const state = get();
        const existing = state.noteThreads.find((t) => t.contactId === contactId);
        if (existing) {
          set((s) => ({
            activeThreadId: existing.id,
            noteThreads: s.noteThreads.map((t) => (t.id === existing.id ? { ...t, unreadCount: 0 } : t)),
          }));
          return existing.id;
        }
        const contact = state.contacts.find((c) => c.id === contactId);
        if (!contact) return state.activeThreadId;
        const newId = `nt-${contact.id}`;
        set((s) => ({
          activeThreadId: newId,
          noteThreads: [
            {
              id: newId,
              contactId: contact.id,
              appName: contact.defaultApp,
              name: contact.name,
              initials: contact.initials,
              active: true,
              unreadCount: 0,
              lastTime: 'Ahora',
              avatarGradient: contact.avatarGradient,
              messages: [
                {
                  id: `nm-init-${contact.id}`,
                  sender: 'system',
                  text: `Hilo de notas iniciado para ${contact.name} (${contact.areaLabel}).`,
                  time: nowTimeLabel(),
                },
              ],
            },
            ...s.noteThreads,
          ],
        }));
        return newId;
      },

      selectThread: (threadId) =>
        set((s) => ({
          activeThreadId: threadId,
          noteThreads: s.noteThreads.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
        })),

      addNoteMessage: (threadId, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        const time = nowTimeLabel();
        set((s) => ({
          noteThreads: s.noteThreads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  lastTime: time,
                  unreadCount: 0,
                  messages: [...t.messages, { id: `nm-${Date.now()}`, sender: 'me', text: trimmed, time }],
                }
              : t,
          ),
        }));
      },

      addGoal: (name, targetHours, targetDate, icon) =>
        set((s) => ({
          goals: [
            ...s.goals,
            {
              id: `g-${Date.now()}`,
              name: name.trim(),
              bonusHours: 0,
              targetHours: Math.max(10, targetHours),
              targetDate: targetDate.trim() || 'Dic 2026',
              icon,
              accentIndex: (((s.goals.length) % 4) + 1) as 1 | 2 | 3 | 4,
            },
          ],
        })),

      addGoalHours: (goalId, hours) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === goalId ? { ...g, bonusHours: g.bonusHours + Math.max(0.5, hours) } : g)),
        })),

      toggleAutoHabitRule: (ruleId) =>
        set((s) => ({
          autoHabitRules: s.autoHabitRules.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r)),
        })),

      toggleHabitOffer: (offerId) =>
        set((s) => ({
          habitOffers: s.habitOffers.map((o) => (o.id === offerId ? { ...o, activated: !o.activated } : o)),
        })),

      addMilestoneRecord: (titleEs, titleEn, hoursDelta) =>
        set((s) => ({
          milestoneHistory: [
            { id: `mh-${Date.now()}`, titleEs, titleEn, date: todayIso(), hoursDelta },
            ...s.milestoneHistory,
          ],
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
    }),
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        version: state.version,
        loggedOut: state.loggedOut,
        profile: state.profile,
        settings: state.settings,
        notificationPrefs: state.notificationPrefs,
        accessPrefs: state.accessPrefs,
        entries: state.entries,
        projectCards: state.projectCards,
        selectedProjectId: state.selectedProjectId,
        departments: state.departments,
        areas: state.areas,
        deliverables: state.deliverables,
        cuts: state.cuts,
        contacts: state.contacts,
        noteThreads: state.noteThreads,
        activeThreadId: state.activeThreadId,
        goals: state.goals,
        autoHabitRules: state.autoHabitRules,
        connectedTools: state.connectedTools,
        habitOffers: state.habitOffers,
        milestoneHistory: state.milestoneHistory,
        notifications: state.notifications,
      }),
    },
  ),
);
