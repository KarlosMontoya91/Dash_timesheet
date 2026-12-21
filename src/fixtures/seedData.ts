import seedTuples from './timesheetSeed.json';
import { MONTHS_FULL } from '@/i18n/translations';
import type { TimesheetCut, TimesheetEntry, TimesheetState } from '@/domain/types';

export const STORE_VERSION = 1;

type SeedTuple = [string, string, string, string, string, string, number, string];

export function hydrateSeedEntries(): TimesheetEntry[] {
  return (seedTuples as SeedTuple[]).map((t, idx) => ({
    id: `ts-${idx + 1}`,
    day: t[0],
    category: t[1],
    activityType: t[2],
    dependency: t[3],
    app: t[4],
    activity: t[5],
    hours: t[6],
    createdDate: t[7],
  }));
}

function buildInitialMonthlyCuts(entries: TimesheetEntry[]): TimesheetCut[] {
  const months = ['2026-12', '2026-11', '2026-10', '2026-09', '2026-08', '2026-07'];
  const colors = ['#c82379', '#8a4df0', '#38bdf8', '#3fd494', '#f69260', '#eab308'];

  return months.map((mk, idx) => {
    const mEntries = entries.filter((e) => e.day.startsWith(mk));
    const monthNum = Number(mk.slice(5, 7)) - 1;
    const byApp = new Map<string, { dep: string; count: number; hours: number }>();
    for (const e of mEntries) {
      const appKey = e.app === 'No Aplica' ? e.category : e.app;
      const cur = byApp.get(appKey) ?? { dep: e.dependency, count: 0, hours: 0 };
      cur.count += 1;
      cur.hours += e.hours;
      if (cur.dep === 'No Aplica' && e.dependency !== 'No Aplica') cur.dep = e.dependency;
      byApp.set(appKey, cur);
    }

    const items = Array.from(byApp.entries())
      .map(([app, v], i) => ({
        id: `cl-${mk}-${i}`,
        app,
        dependency: v.dep,
        entriesCount: v.count,
        hours: Math.round(v.hours * 10) / 10,
      }))
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 6);

    const monthNameEs = MONTHS_FULL.es[monthNum] ?? mk;
    return {
      id: `cut-${mk}`,
      code: `TS-${mk}`,
      title: `${monthNameEs} 2026`,
      periodKey: mk,
      dependency: items[0]?.dependency ?? 'Secretaría de Administración',
      issuedDate: `${mk}-28`,
      dueDate: `${mk}-30`,
      status: idx === 0 ? 'review' : idx === 1 ? 'review' : 'approved',
      initials: monthNameEs.slice(0, 2).toUpperCase(),
      avatarColor: colors[idx % colors.length],
      items,
    };
  });
}

export function createSeedState(): TimesheetState {
  const entries = hydrateSeedEntries();
  const cuts = buildInitialMonthlyCuts(entries);

  return {
    version: STORE_VERSION,
    loggedOut: false,
    introReplayKey: 0,
    profile: {
      id: 'user-karlos',
      displayName: 'Karlos Montoya',
      fullName: 'CARLOS ALONSO CRUZ MONTOYA',
      role: 'Diseño UX/UI & Arquitectura Digital',
      email: 'karlos.montoya@timesheet.dev',
      phone: '+52 81 0000 0000',
      location: 'Monterrey, Nuevo León',
      memberSince: 'Enero 2024',
      tier: 'Senior',
      verified: true,
      avatarInitials: 'KM',
    },
    settings: {
      lang: 'es', // Español predeterminado
      period: '2026',
      dailyTargetHours: 8,
      monthlyTargetHours: 168,
      weekStartsOn: 'Monday',
      theme: 'light',
      palette: 'berry',
      reduceMotion: false,
    },
    notificationPrefs: {
      dailyReminder: true,
      weeklySummary: true,
      deliverableUpdates: true,
      goalAlerts: true,
    },
    accessPrefs: {
      localEncryptionNote: true,
      autoBackup: true,
      phase2Ready: true,
      showCsvExport: true,
    },
    entries,
    projectCards: [
      {
        id: 'proj-via',
        appName: 'Vía - Sistema de Diseño',
        dependency: 'Secretaría de Administración',
        code: 'VIA-DS',
        style: 'obsidian',
        paused: false,
        controls: { priority: true, trackGoal: true, reminders: true, aiAssist: true },
      },
      {
        id: 'proj-supply',
        appName: 'SupplyHub 2.0',
        dependency: 'Secretaría de Economía',
        code: 'SH-20',
        style: 'prism',
        paused: false,
        controls: { priority: true, trackGoal: true, reminders: true, aiAssist: false },
      },
      {
        id: 'proj-convenio',
        appName: 'Convenio Marco',
        dependency: 'Secretaría de Administración',
        code: 'CM-TV',
        style: 'obsidian',
        paused: false,
        controls: { priority: true, trackGoal: true, reminders: false, aiAssist: true },
      },
      {
        id: 'proj-datos',
        appName: 'Plataforma de Datos Abiertos',
        dependency: 'Secretaria De Participacion Ciudadana',
        code: 'PDA-NL',
        style: 'prism',
        paused: false,
        controls: { priority: false, trackGoal: true, reminders: false, aiAssist: false },
      },
    ],
    selectedProjectId: 'proj-via',
    departments: [
      { id: 'dep-adm', name: 'Secretaría de Administración', shortCode: 'ADM', active: true },
      { id: 'dep-eco', name: 'Secretaría de Economía', shortCode: 'ECO', active: true },
      { id: 'dep-pc', name: 'Secretaria De Participacion Ciudadana', shortCode: 'SPC', active: true },
      { id: 'dep-ma', name: 'Sría. Medio Ambiente', shortCode: 'SMA', active: true },
      { id: 'dep-tur', name: 'Secretaria De Turismo', shortCode: 'TUR', active: true },
      { id: 'dep-ctg', name: 'Contraloría y Transparencia Gub.', shortCode: 'CTG', active: true },
    ],
    areas: [
      { id: 'ar-via', name: 'Sistema de Diseño VÍA', shortName: 'VÍA', initials: 'VD', color: '#c82379' },
      { id: 'ar-eco', name: 'Economía / SupplyHub', shortName: 'Supply', initials: 'SH', color: '#8a4df0' },
      { id: 'ar-adm', name: 'Convenio Marco / Tienda', shortName: 'Tienda', initials: 'CM', color: '#3fd494' },
      { id: 'ar-sst', name: 'Proyecta SST / IA & MCP', shortName: 'IA/MCP', initials: 'AI', color: '#f69260' },
      { id: 'ar-tur', name: 'Turismo & Medio Ambiente', shortName: 'SECTUR', initials: 'TM', color: '#38bdf8' },
    ],
    deliverables: [
      { id: 'del-1', title: 'Integración VÍA + Penpot maquetación', app: 'Vía - Sistema de Diseño', dependency: 'Secretaría de Administración', category: 'Proyecto', estimatedHours: 16, stage: 'backlog', progressPct: 20, areaId: 'ar-via', dueLabel: 'Dic 2026', order: 0 },
      { id: 'del-2', title: 'Documentación de componentes Drupal 11', app: 'Vía - Sistema de Diseño', dependency: 'Secretaría de Administración', category: 'Mejoras', estimatedHours: 14, stage: 'backlog', progressPct: 15, areaId: 'ar-via', dueLabel: 'Ene 2027', order: 1 },
      { id: 'del-3', title: 'Análisis HU Proyecta SST', app: 'Proyecta SST', dependency: 'Secretaría de Administración', category: 'Proyecto', estimatedHours: 20, stage: 'analysis', progressPct: 35, areaId: 'ar-sst', dueLabel: 'Dic 2026', order: 0 },
      { id: 'del-4', title: 'Flujos Fase 2 SupplyHub 2.0', app: 'SupplyHub 2.0', dependency: 'Secretaría de Economía', category: 'Proyecto', estimatedHours: 24, stage: 'analysis', progressPct: 40, areaId: 'ar-eco', dueLabel: 'Dic 2026', order: 1 },
      { id: 'del-5', title: 'Constructor VÍA con IA + Plugin Figma', app: 'Vía - Sistema de Diseño', dependency: 'Secretaría de Administración', category: 'Proyecto', estimatedHours: 32, stage: 'building', progressPct: 65, areaId: 'ar-sst', dueLabel: 'Dic 2026', order: 0 },
      { id: 'del-6', title: 'Mockups Aguas Residuales', app: 'Aguas Residuales', dependency: 'Sría. Medio Ambiente', category: 'Proyecto', estimatedHours: 18, stage: 'building', progressPct: 60, areaId: 'ar-tur', dueLabel: 'Dic 2026', order: 1 },
      { id: 'del-7', title: 'Pruebas JSON Figma + MCP Antigravity', app: 'Convenio Marco', dependency: 'Secretaría de Administración', category: 'Proyecto', estimatedHours: 22, stage: 'testing', progressPct: 85, areaId: 'ar-adm', dueLabel: '18 Dic 2026', order: 0 },
      { id: 'del-8', title: 'Comparativa pantallas SupplyHub vs Figma', app: 'SupplyHub 2.0', dependency: 'Secretaría de Economía', category: 'Proyecto', estimatedHours: 16, stage: 'testing', progressPct: 80, areaId: 'ar-eco', dueLabel: 'Dic 2026', order: 1 },
      { id: 'del-9', title: 'Historias de Usuario Tienda Virtual Fase 1', app: 'Convenio Marco', dependency: 'Secretaría de Administración', category: 'Proyecto', estimatedHours: 28, stage: 'done', progressPct: 100, areaId: 'ar-adm', dueLabel: 'Entregado Dic', order: 0 },
      { id: 'del-10', title: 'Ajustes filtros maqueta SECTUR', app: 'SECTUR', dependency: 'Secretaria De Turismo', category: 'Proyecto', estimatedHours: 14, stage: 'done', progressPct: 100, areaId: 'ar-tur', dueLabel: 'Entregado', order: 1 },
    ],
    cuts,
    contacts: [
      { id: 'ct-gabriel', name: 'Gabriel · Líder Proyecta SST', handle: 'proyecta.sst', initials: 'GS', type: 'Person', favourite: true, areaLabel: 'Dirección de Proyectos', defaultApp: 'Vía - Sistema de Diseño', lastLoggedHours: 2, lastLoggedLabel: '2 h · 15 Dic', avatarGradient: ['#c82379', '#8a4df0'] },
      { id: 'ct-eco', name: 'Equipo SupplyHub 2.0', handle: 'economia.nl', initials: 'SH', type: 'Department', favourite: true, areaLabel: 'Secretaría de Economía', defaultApp: 'SupplyHub 2.0', lastLoggedHours: 4, lastLoggedLabel: '4 h · 26 Nov', avatarGradient: ['#5b6ef5', '#3b4fd8'] },
      { id: 'ct-adm', name: 'Secretaría de Administración', handle: 'admin.nl', initials: 'SA', type: 'Department', favourite: true, areaLabel: 'VÍA & Convenio Marco', defaultApp: 'Convenio Marco', lastLoggedHours: 8, lastLoggedLabel: '8 h · 01 Dic', avatarGradient: ['#10b981', '#059669'] },
      { id: 'ct-ux', name: 'Equipo UX / Arquitectura', handle: 'ux.via', initials: 'UX', type: 'Person', favourite: true, areaLabel: 'Sistema de Diseño VÍA', defaultApp: 'Vía - Sistema de Diseño', lastLoggedHours: 6, lastLoggedLabel: '6 h · 18 Dic', avatarGradient: ['#f59e0b', '#d97706'] },
      { id: 'ct-tur', name: 'Secretaría de Turismo', handle: 'sectur.nl', initials: 'ST', type: 'Department', favourite: false, areaLabel: 'SECTUR & Analytics', defaultApp: 'SECTUR', lastLoggedHours: 6, lastLoggedLabel: '6 h · 05 Jun', avatarGradient: ['#38bdf8', '#0284c7'] },
      { id: 'ct-ma', name: 'Sría. Medio Ambiente', handle: 'ambiente.nl', initials: 'MA', type: 'Department', favourite: false, areaLabel: 'Aguas Residuales', defaultApp: 'Aguas Residuales', lastLoggedHours: 4, lastLoggedLabel: '4 h · 18 Ago', avatarGradient: ['#4ade80', '#16a34a'] },
      { id: 'ct-pc', name: 'Participación Ciudadana', handle: 'datos.nl', initials: 'PC', type: 'Department', favourite: false, areaLabel: 'Plataforma Datos Abiertos', defaultApp: 'Plataforma de Datos Abiertos', lastLoggedHours: 3, lastLoggedLabel: '3 h · CKAN', avatarGradient: ['#a855f7', '#7e22ce'] },
      { id: 'ct-qa', name: 'Equipo QA Tienda Virtual', handle: 'qa.convenio', initials: 'QA', type: 'Person', favourite: false, areaLabel: 'Convenio Marco Fase 1', defaultApp: 'Convenio Marco', lastLoggedHours: 3, lastLoggedLabel: '3 h · 18 Ago', avatarGradient: ['#f43f5e', '#be123c'] },
    ],
    noteThreads: [
      {
        id: 'nt-daily',
        name: 'Bitácora Diaria · Karlos',
        initials: 'KM',
        isMain: true,
        active: true,
        unreadCount: 0,
        lastTime: '18 Dic',
        avatarGradient: ['#18181b', '#27272a'],
        messages: [
          { id: 'nm-1', sender: 'me', text: 'Completé pruebas de implementación de Figma y MCP con Antigravity (6 h) y revisión de HU de Tienda Virtual (2 h).', time: '18 Dic · 16:30' },
          { id: 'nm-2', sender: 'system', text: 'Recordatorio: 112 h registradas en Diciembre 2026 hasta el 18 Dic.', time: '18 Dic · 17:00' },
        ],
      },
      {
        id: 'nt-via',
        contactId: 'ct-ux',
        appName: 'Vía - Sistema de Diseño',
        name: 'Vía - Sistema de Diseño',
        initials: 'VD',
        active: true,
        unreadCount: 1,
        lastTime: '15 Dic',
        avatarGradient: ['#c82379', '#8a4df0'],
        messages: [
          { id: 'nm-3', sender: 'me', text: 'Ajustes al prompt maestro del plugin de Figma e integración de tokens VÍA listos para demo.', time: '15 Dic · 13:00' },
          { id: 'nm-4', sender: 'system', text: 'Pendiente: subir guía de migración de componentes a Penpot.', time: '15 Dic · 14:15' },
        ],
      },
      {
        id: 'nt-supply',
        contactId: 'ct-eco',
        appName: 'SupplyHub 2.0',
        name: 'SupplyHub 2.0',
        initials: 'SH',
        active: true,
        unreadCount: 0,
        lastTime: '26 Nov',
        avatarGradient: ['#5b6ef5', '#3b4fd8'],
        messages: [
          { id: 'nm-5', sender: 'me', text: 'Definición de línea base y acuerdos de revisión de pantallas comparativas vs Figma cerrados.', time: '26 Nov · 15:20' },
        ],
      },
      {
        id: 'nt-convenio',
        contactId: 'ct-adm',
        appName: 'Convenio Marco',
        name: 'Convenio Marco · Tienda Virtual',
        initials: 'CM',
        active: true,
        unreadCount: 0,
        lastTime: '18 Dic',
        avatarGradient: ['#10b981', '#059669'],
        messages: [
          { id: 'nm-6', sender: 'me', text: 'Historias de usuario Fase 1 refinadas y scripts de Analytics/GTM validados.', time: '18 Dic · 12:10' },
        ],
      },
      {
        id: 'nt-gabriel',
        contactId: 'ct-gabriel',
        name: 'Gabriel · Proyecta SST',
        initials: 'GS',
        active: true,
        unreadCount: 0,
        lastTime: '16 Dic',
        avatarGradient: ['#f69260', '#c82379'],
        messages: [
          { id: 'nm-7', sender: 'me', text: 'Presentación del plugin de Figma y propuesta Proyecta SST revisadas en sesión.', time: '16 Dic · 11:45' },
        ],
      },
    ],
    activeThreadId: 'nt-daily',
    goals: [
      { id: 'g-proj', name: 'Proyectos 2026', matchCategory: 'Proyecto', bonusHours: 0, targetHours: 1400, targetDate: 'Dic 2026', icon: 'layers', accentIndex: 1 },
      { id: 'g-mej', name: 'Mejoras & VÍA 2026', matchCategory: 'Mejoras', bonusHours: 0, targetHours: 400, targetDate: 'Dic 2026', icon: 'sparkles', accentIndex: 2 },
      { id: 'g-cap', name: 'Capacitación 2026', matchCategory: 'Capacitación', bonusHours: 0, targetHours: 180, targetDate: 'Dic 2026', icon: 'book', accentIndex: 3 },
      { id: 'g-doc', name: 'Documentación Técnica', matchType: 'Documentación Técnica', bonusHours: 0, targetHours: 260, targetDate: 'Dic 2026', icon: 'file', accentIndex: 4 },
      { id: 'g-sup', name: 'SupplyHub 2.0 (2026)', matchApp: 'SupplyHub 2.0', bonusHours: 0, targetHours: 220, targetDate: 'Dic 2026', icon: 'code', accentIndex: 1 },
    ],
    autoHabitRules: [
      { id: 'hr-1', titleEs: 'Registro diario 17:30', titleEn: 'Daily 5:30 PM reminder', descEs: 'Evitar rezago entre el día trabajado y la fecha de elaboración.', descEn: 'Keep same-day timesheet logging high.', enabled: true, icon: 'clock' },
      { id: 'hr-2', titleEs: 'Bloque de capacitación semanal', titleEn: 'Weekly learning block', descEs: 'Reservar al menos 4 h por semana a cursos y pruebas IA.', descEn: 'Reserve at least 4h/week for courses and AI labs.', enabled: true, icon: 'zap' },
      { id: 'hr-3', titleEs: 'Cierre de corte viernes', titleEn: 'Friday sheet review', descEs: 'Validar que la semana sume 40 h antes del cierre.', descEn: 'Verify 40h weekly total before Friday sign-off.', enabled: false, icon: 'calendar' },
    ],
    connectedTools: [
      { id: 'tl-1', name: 'Figma + MCP Plugin', category: 'Diseño & Prototipado', handle: 'Vía Design System', primary: true, color: '#c82379' },
      { id: 'tl-2', name: 'Jira & Tableros', category: 'Seguimiento HU', handle: 'Convenio Marco / VÍA', primary: false, color: '#3b82f6' },
      { id: 'tl-3', name: 'Penpot & Looker Studio', category: 'Maquetación & Analytics', handle: 'Tableros Institucionales', primary: false, color: '#10b981' },
    ],
    habitOffers: [
      { id: 'ho-1', titleEs: 'Registro el mismo día', titleEn: 'Same-day logging', badgeEs: 'Meta ≥ 70%', badgeEn: 'Goal ≥ 70%', descEs: 'Registra tus horas el mismo día que realizas la actividad.', descEn: 'Log hours on the exact day you complete the work.', activated: true, accentIndex: 1 },
      { id: 'ho-2', titleEs: 'Bloque Deep Work (≥4 h)', titleEn: 'Deep Work blocks (≥4h)', badgeEs: 'Enfoque', badgeEn: 'Focus', descEs: 'Agrupa construcción y diseño en bloques continuos sin interrupciones.', descEn: 'Group build and design into uninterrupted focus blocks.', activated: true, accentIndex: 2 },
      { id: 'ho-3', titleEs: 'Laboratorio IA & MCP', titleEn: 'AI & MCP Lab', badgeEs: 'Innovación', badgeEn: 'Innovation', descEs: 'Dedica 4 horas semanales a automatizar diseño y documentación.', descEn: 'Spend 4h/week automating design & documentation workflows.', activated: false, accentIndex: 3 },
      { id: 'ho-4', titleEs: 'Documentación al día', titleEn: 'Up-to-date docs', badgeEs: 'Calidad', badgeEn: 'Quality', descEs: 'Acompaña cada ajuste en VÍA con actualización de guía.', descEn: 'Pair every VÍA component change with doc updates.', activated: false, accentIndex: 4 },
    ],
    milestoneHistory: [
      { id: 'mh-1', titleEs: 'Superaste 6,200 horas acumuladas (2024–2026)', titleEn: 'Passed 6,200 cumulative hours (2024–2026)', date: '18 Dic 2026', hoursDelta: 6260 },
      { id: 'mh-2', titleEs: '2,000+ horas registradas en el año 2026', titleEn: '2,000+ hours logged in 2026', date: '16 Dic 2026', hoursDelta: 2017 },
      { id: 'mh-3', titleEs: '679 h acumuladas en Vía - Sistema de Diseño', titleEn: '679h accumulated in Vía Design System', date: '01 Dic 2026', hoursDelta: 679 },
      { id: 'mh-4', titleEs: '551 h acumuladas en SupplyHub 2.0', titleEn: '551h accumulated in SupplyHub 2.0', date: '26 Nov 2026', hoursDelta: 551 },
    ],
    notifications: [
      { id: 'n-1', titleEs: 'CSV Timesheet_211226 cargado', titleEn: 'Timesheet_211226 CSV loaded', subEs: '1,971 actividades reales sincronizadas (6,260.0 h).', subEn: '1,971 real activities synced (6,260.0 h).', timeAgo: 'Hoy', read: false, kind: 'log', route: '/activity' },
      { id: 'n-2', titleEs: 'Diciembre 2026 en curso: 112.0 h', titleEn: 'December 2026 in progress: 112.0 h', subEs: '67% de la meta mensual de 168 h.', subEn: '67% of 168 h monthly target.', timeAgo: '18 Dic', read: false, kind: 'goal', route: '/overview' },
      { id: 'n-3', titleEs: 'Corte TS-2026-12 listo para revisión', titleEn: 'Sheet TS-2026-12 ready for review', subEs: 'Puedes revisar e imprimir tu hoja mensual en Cortes.', subEn: 'Review and print your monthly summary in Sheets.', timeAgo: '18 Dic', read: false, kind: 'report', route: '/invoices' },
      { id: 'n-4', titleEs: 'Vía - Sistema de Diseño supera 679 h', titleEn: 'Vía Design System passed 679 h', subEs: 'Aplicación #1 en inversión de tiempo.', subEn: '#1 application by total logged time.', timeAgo: '01 Dic', read: true, kind: 'project', route: '/manage' },
    ],
  };
}
