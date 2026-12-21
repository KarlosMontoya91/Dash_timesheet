import type { TimesheetEntry } from './types';

export function parseTimesheetCsv(csvText: string): TimesheetEntry[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQ = false;

  for (let i = 0; i < csvText.length; i++) {
    const c = csvText[i];
    const n = csvText[i + 1];
    if (inQ) {
      if (c === '"' && n === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQ = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQ = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\r' && n === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const validRows = rows.filter((r) => r.length >= 8);
  if (validRows.length < 2) return [];

  const header = validRows[0].map((h) => h.trim().toLowerCase());
  const hasAccionesCol = header[0] === 'acciones' || header[1]?.includes('día') || header[1]?.includes('dia');
  const offset = hasAccionesCol ? 1 : 0;

  const parsed: TimesheetEntry[] = [];
  for (let i = 1; i < validRows.length; i++) {
    const r = validRows[i];
    const day = (r[offset] ?? '').trim();
    const hours = Math.round((parseFloat(r[offset + 6] ?? '0') || 0) * 100) / 100;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || hours <= 0) continue;

    parsed.push({
      id: `ts-imp-${Date.now()}-${i}`,
      day,
      category: (r[offset + 1] ?? '').trim() || 'Proyecto',
      activityType: (r[offset + 2] ?? '').trim() || 'Análisis',
      dependency: (r[offset + 3] ?? '').trim() || 'No Aplica',
      app: (r[offset + 4] ?? '').trim() || 'No Aplica',
      activity: (r[offset + 5] ?? '').trim().replace(/\s+/g, ' ') || 'Actividad registrada',
      hours,
      createdDate: (r[offset + 8] ?? day).trim() || day,
    });
  }

  return parsed.sort((a, b) => b.day.localeCompare(a.day));
}

export function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeTimesheetCsv(entries: TimesheetEntry[], ownerName: string): string {
  const headers = [
    'Acciones',
    'Día',
    'Categoria',
    'Tipo de actividad',
    'Dependencia',
    'Aplicación',
    'Actividad',
    'Duración (Horas)',
    'Responsable',
    'Fecha de elaboración',
  ];
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...entries.map((e) =>
      [
        '',
        e.day,
        e.category,
        e.activityType,
        e.dependency,
        e.app,
        e.activity,
        e.hours,
        ownerName,
        e.createdDate,
      ]
        .map(escapeCsvCell)
        .join(','),
    ),
  ];
  return lines.join('\n');
}
