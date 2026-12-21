import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, FileText, Plus, Printer, Send, X } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, formatHours, translateAppOrDep } from '@/i18n/translations';
import { SpectraLogo } from '@/components/SpectraLogo';
import type { CutStatus, TimesheetCut } from '@/domain/types';

function cutTotal(c: TimesheetCut): number {
  return Math.round(c.items.reduce((s, i) => s + i.hours, 0) * 10) / 10;
}

export function InvoicesPage() {
  const [searchParams] = useSearchParams();
  const lang = useTimesheetStore((s) => s.settings.lang);
  const profile = useTimesheetStore((s) => s.profile);
  const cuts = useTimesheetStore((s) => s.cuts);
  const createCut = useTimesheetStore((s) => s.createCut);
  const setCutStatus = useTimesheetStore((s) => s.setCutStatus);
  const t = DICT[lang].invoices;

  const [tab, setTab] = useState<'all' | CutStatus>('all');
  const [selectedId, setSelectedId] = useState(searchParams.get('cut') ?? cuts[0]?.id ?? '');
  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [periodKey, setPeriodKey] = useState('2026-12');
  const [app, setApp] = useState('Vía - Sistema de Diseño');
  const [hrs, setHrs] = useState('40');

  useEffect(() => {
    const p = searchParams.get('cut');
    if (p && cuts.some((c) => c.id === p)) setSelectedId(p);
  }, [searchParams, cuts]);

  const reviewHrs = useMemo(() => cuts.filter((c) => c.status === 'review').reduce((s, c) => s + cutTotal(c), 0), [cuts]);
  const approvedHrs = useMemo(() => cuts.filter((c) => c.status === 'approved').reduce((s, c) => s + cutTotal(c), 0), [cuts]);
  const draftHrs = useMemo(() => cuts.filter((c) => c.status === 'draft').reduce((s, c) => s + cutTotal(c), 0), [cuts]);

  const filtered = tab === 'all' ? cuts : cuts.filter((c) => c.status === tab);
  const activeCut = cuts.find((c) => c.id === selectedId) ?? filtered[0] ?? cuts[0];

  const statusBadge = (st: CutStatus) => {
    if (st === 'approved') return { cls: 'badge badge-success', label: t.approved };
    if (st === 'review') return { cls: 'badge badge-warning', label: t.review };
    return { cls: 'badge badge-info', label: t.draft };
  };

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setNewOpen(true)}>
            <Plus size={15} /> {t.newCut}
          </button>
        </div>
      </div>

      <div className="enter-group enter-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 16 }}>
        <div className="card">
          <div className="deals-kpi-head"><span className="deals-kpi-icon" style={{ background: 'var(--status-warning-bg)', color: 'var(--status-warning)' }}><Clock size={14} /></span>{t.kpiPending}</div>
          <div className="deals-kpi-val tabular" style={{ marginTop: 10 }}>{formatHours(reviewHrs)}</div>
        </div>
        <div className="card">
          <div className="deals-kpi-head"><span className="deals-kpi-icon" style={{ background: 'var(--status-success-bg)', color: 'var(--status-success)' }}><CheckCircle2 size={14} /></span>{t.kpiApproved}</div>
          <div className="deals-kpi-val tabular" style={{ marginTop: 10 }}>{formatHours(approvedHrs)}</div>
        </div>
        <div className="card">
          <div className="deals-kpi-head"><span className="deals-kpi-icon" style={{ background: 'var(--status-info-bg)', color: 'var(--status-info)' }}><FileText size={14} /></span>{t.kpiDraft}</div>
          <div className="deals-kpi-val tabular" style={{ marginTop: 10 }}>{formatHours(draftHrs)}</div>
        </div>
      </div>

      <div className="enter-group enter-delay-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 16, alignItems: 'start' }}>
        <section className="card">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
            {(
              [
                { key: 'all', label: t.all },
                { key: 'approved', label: t.approved },
                { key: 'review', label: t.review },
                { key: 'draft', label: t.draft },
              ] as const
            ).map((tb) => (
              <button key={tb.key} type="button" className={`btn btn-sm ${tab === tb.key ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(tb.key)}>
                {tb.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.map((c) => {
              const badge = statusBadge(c.status);
              const sel = activeCut?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '11px 12px',
                    borderRadius: 14,
                    border: sel ? '1.5px solid var(--fg-primary)' : '1px solid var(--border-subtle)',
                    background: sel ? 'var(--bg-inset)' : 'var(--bg-card)',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ width: 34, height: 34, borderRadius: '50%', background: c.avatarColor, color: '#fff', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {c.initials}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                      <div className="tabular" style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{c.code} · {c.periodKey}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <strong className="tabular" style={{ fontSize: 13 }}>{formatHours(cutTotal(c))}</strong>
                    <span className={badge.cls}>{badge.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {activeCut && (
          <section className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <SpectraLogo size={32} showText={false} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Spectra Timesheet</div>
                  <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{profile.fullName}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--fg-muted)' }}>TIMESHEET</div>
                <div className="tabular" style={{ fontWeight: 700, fontSize: 14 }}>{activeCut.code}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: 12.5 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{t.responsible}</div>
                <div style={{ fontWeight: 600 }}>{profile.displayName}</div>
                <div style={{ fontSize: 11.5, color: 'var(--fg-muted)' }}>{translateAppOrDep(activeCut.dependency, lang)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{t.period}</div>
                <div className="tabular" style={{ fontWeight: 600 }}>{activeCut.title}</div>
              </div>
            </div>

            <div className="table-wrap" style={{ marginTop: 14 }}>
              <table className="data-table" style={{ minWidth: 320 }}>
                <thead>
                  <tr>
                    <th>{DICT[lang].overview.colApp}</th>
                    <th style={{ textAlign: 'right' }}>{DICT[lang].overview.totalRecords}</th>
                    <th style={{ textAlign: 'right' }}>{DICT[lang].overview.colHours}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeCut.items.map((it) => (
                    <tr key={it.id}>
                      <td style={{ fontWeight: 500 }}>{it.app}</td>
                      <td className="tabular" style={{ textAlign: 'right' }}>{it.entriesCount}</td>
                      <td className="tabular" style={{ textAlign: 'right', fontWeight: 600 }}>{formatHours(it.hours)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border-subtle)', fontWeight: 700, fontSize: 15 }}>
              <span>{t.totalHours}</span>
              <span className="tabular">{formatHours(cutTotal(activeCut))}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
              {activeCut.status === 'draft' && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setCutStatus(activeCut.id, 'review')}>
                  <Send size={13} /> {t.issueCut}
                </button>
              )}
              {activeCut.status === 'review' && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setCutStatus(activeCut.id, 'approved')}>
                  <CheckCircle2 size={13} /> {t.approveCut}
                </button>
              )}
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print?.()}>
                <Printer size={13} /> {t.print}
              </button>
            </div>
          </section>
        )}
      </div>

      {newOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setNewOpen(false)}>
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>{t.newCut}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNewOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim()) return;
                const created = createCut(title, periodKey, 'Secretaría de Administración', [
                  { id: `cli-${Date.now()}`, app, dependency: 'Secretaría de Administración', entriesCount: 5, hours: Number(hrs) || 40 },
                ]);
                setSelectedId(created.id);
                setTitle('');
                setNewOpen(false);
              }}
            >
              <input className="input" placeholder={lang === 'es' ? 'Nombre del corte (ej. Enero 2027)' : 'Sheet name (e.g. January 2027)'} value={title} onChange={(e) => setTitle(e.target.value)} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input className="input tabular" value={periodKey} onChange={(e) => setPeriodKey(e.target.value)} />
                <input type="number" className="input tabular" value={hrs} onChange={(e) => setHrs(e.target.value)} />
              </div>
              <input className="input" value={app} onChange={(e) => setApp(e.target.value)} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setNewOpen(false)}>{lang === 'es' ? 'Cancelar' : 'Cancel'}</button>
                <button type="submit" className="btn btn-primary">{lang === 'es' ? 'Crear corte' : 'Create sheet'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
