import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Upload, X } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, translateActivityType, translateCategory } from '@/i18n/translations';
import { parseTimesheetCsv } from '@/domain/csvParser';

const CATEGORIES = ['Proyecto', 'Mejoras', 'Capacitación', 'Administrativo', 'Asesoría', 'Soporte', 'Infraestructura'];
const ACTIVITY_TYPES = [
  'Construcción',
  'Diseño',
  'Pruebas',
  'Documentación Técnica',
  'Análisis',
  'Junta',
  'Recibir curso',
  'Autocapacitación',
  'Apoyo a otros departamentos o colaboradores',
  'Llenado de Timesheet',
  'Vacaciones',
  'Asueto',
];

const DEFAULT_APPS = [
  'Vía - Sistema de Diseño',
  'SupplyHub 2.0',
  'Convenio Marco',
  'Plataforma de Datos Abiertos',
  'Aguas Residuales',
  'MiOficina',
  'SECTUR',
  'MiPortal',
  'Proyecta SST',
  'No Aplica',
];

interface LogActivityModalProps {
  open: boolean;
  mode: 'log' | 'import';
  defaultDay?: string;
  defaultApp?: string;
  onClose: () => void;
}

export function LogActivityModal({ open, mode, defaultDay, defaultApp, onClose }: LogActivityModalProps) {
  const lang = useTimesheetStore((s) => s.settings.lang);
  const departments = useTimesheetStore((s) => s.departments);
  const logEntry = useTimesheetStore((s) => s.logEntry);
  const importCsvEntries = useTimesheetStore((s) => s.importCsvEntries);
  const t = DICT[lang];

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const [day, setDay] = useState(defaultDay || todayStr);
  const [category, setCategory] = useState('Proyecto');
  const [activityType, setActivityType] = useState('Construcción');
  const [dependency, setDependency] = useState('Secretaría de Administración');
  const [app, setApp] = useState(defaultApp || 'Vía - Sistema de Diseño');
  const [hoursStr, setHoursStr] = useState('4');
  const [activity, setActivity] = useState('');
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const descRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDay(defaultDay || todayStr);
      setApp(defaultApp || 'Vía - Sistema de Diseño');
      setActivity('');
      setHoursStr('4');
      setError(null);
      setDoneMsg(null);
      if (mode === 'log') {
        requestAnimationFrame(() => descRef.current?.focus());
      }
    }
  }, [open, mode, defaultDay, defaultApp, todayStr]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const hrs = Number(hoursStr);
    if (!activity.trim()) {
      setError(lang === 'es' ? 'Describe la actividad realizada.' : 'Please enter an activity description.');
      return;
    }
    if (!Number.isFinite(hrs) || hrs <= 0 || hrs > 24) {
      setError(lang === 'es' ? 'Ingresa horas válidas entre 0.5 y 24.' : 'Enter valid hours between 0.5 and 24.');
      return;
    }
    logEntry({ day, category, activityType, dependency, app, activity, hours: hrs });
    setDoneMsg(
      lang === 'es'
        ? `Registradas ${hrs} h el ${day} en ${app === 'No Aplica' ? category : app}.`
        : `Logged ${hrs} h on ${day} under ${app === 'No Aplica' ? category : app}.`,
    );
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseTimesheetCsv(text);
      if (parsed.length === 0) {
        setError(
          lang === 'es'
            ? 'No se encontraron filas válidas en el CSV. Verifica las columnas Día y Duración (Horas).'
            : 'No valid rows found in CSV. Check Date and Duration (Hours) columns.',
        );
        return;
      }
      const count = importCsvEntries(parsed, importMode);
      setDoneMsg(
        lang === 'es'
          ? `¡Importación exitosa! Se cargaron ${count} actividades desde ${file.name}.`
          : `Import successful! Loaded ${count} entries from ${file.name}.`,
      );
    } catch {
      setError(lang === 'es' ? 'Error al leer el archivo CSV.' : 'Failed to read CSV file.');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: 520 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'var(--accent-1-tint)',
                color: 'var(--accent-1)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {mode === 'log' ? <Clock size={16} /> : <Upload size={16} />}
            </span>
            <div>
              <h2 id="log-modal-title" style={{ fontSize: 16.5, fontWeight: 600 }}>
                {mode === 'log' ? t.modal.logTitle : t.modal.importTitle}
              </h2>
              <p style={{ fontSize: 12, color: 'var(--fg-muted)' }}>
                {mode === 'log' ? t.modal.logSub : t.modal.importSub}
              </p>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {doneMsg ? (
          <div style={{ padding: '16px 0', textAlign: 'center' }}>
            <CheckCircle2 size={40} style={{ color: 'var(--status-success)', marginBottom: 10 }} />
            <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 14 }}>{doneMsg}</p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              {lang === 'es' ? 'Listo' : 'Done'}
            </button>
          </div>
        ) : mode === 'import' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${importMode === 'replace' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setImportMode('replace')}
              >
                {t.modal.importModeReplace}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${importMode === 'merge' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setImportMode('merge')}
              >
                {t.modal.importModeMerge}
              </button>
            </div>

            <label
              className="subcard"
              style={{
                padding: 26,
                textAlign: 'center',
                borderStyle: 'dashed',
                borderColor: 'var(--accent-1)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Upload size={24} style={{ color: 'var(--accent-1)' }} />
              <strong style={{ fontSize: 13.5 }}>{t.modal.chooseCsv}</strong>
              <span style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>Timesheet_*.csv</span>
              <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} style={{ display: 'none' }} />
            </label>

            {error && (
              <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--status-danger)', fontSize: 12.5 }}>
                <AlertCircle size={15} /> {error}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleLogSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label htmlFor="lm-day" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  {t.modal.day}
                </label>
                <input id="lm-day" type="date" className="input tabular" value={day} onChange={(e) => setDay(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="lm-hrs" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  {t.modal.hours}
                </label>
                <input
                  id="lm-hrs"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  className="input tabular"
                  value={hoursStr}
                  onChange={(e) => setHoursStr(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              {[1, 2, 4, 6, 8].map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`btn btn-sm ${Number(hoursStr) === h ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setHoursStr(String(h))}
                >
                  {h} h
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label htmlFor="lm-cat" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  {t.modal.category}
                </label>
                <select id="lm-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{translateCategory(c, lang)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="lm-type" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  {t.modal.activityType}
                </label>
                <select id="lm-type" className="select" value={activityType} onChange={(e) => setActivityType(e.target.value)}>
                  {ACTIVITY_TYPES.map((tp) => (
                    <option key={tp} value={tp}>{translateActivityType(tp, lang)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label htmlFor="lm-dep" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  {t.modal.dependency}
                </label>
                <select id="lm-dep" className="select" value={dependency} onChange={(e) => setDependency(e.target.value)}>
                  {departments.filter((d) => d.active).map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                  <option value="No Aplica">{lang === 'es' ? 'No Aplica' : 'N/A'}</option>
                </select>
              </div>
              <div>
                <label htmlFor="lm-app" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  {t.modal.app}
                </label>
                <select id="lm-app" className="select" value={app} onChange={(e) => setApp(e.target.value)}>
                  {DEFAULT_APPS.map((a) => (
                    <option key={a} value={a}>{a === 'No Aplica' && lang === 'en' ? 'General / N/A' : a}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="lm-desc" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                {t.modal.description}
              </label>
              <input
                ref={descRef}
                id="lm-desc"
                className="input"
                placeholder={lang === 'es' ? 'Ej. Ajustes de componentes VÍA en Figma' : 'e.g. Updated VÍA Figma components'}
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                required
              />
            </div>

            {error && (
              <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--status-danger)', fontSize: 12.5 }}>
                <AlertCircle size={15} /> {error}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                {lang === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button type="submit" className="btn btn-primary">
                {t.modal.save}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
