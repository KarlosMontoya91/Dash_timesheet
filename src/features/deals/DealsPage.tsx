import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, ArrowRight, Clock, Layers, Percent, Plus, Search, TrendingUp, Trophy, X } from 'lucide-react';
import { useTimesheetStore } from '@/store/useTimesheetStore';
import { DICT, formatHours } from '@/i18n/translations';
import type { AreaTag, DeliverableItem, DeliverableStage } from '@/domain/types';
import './Deals.css';

const STAGES: DeliverableStage[] = ['backlog', 'analysis', 'building', 'testing', 'done'];

function stageColor(stage: DeliverableStage): string {
  switch (stage) {
    case 'backlog': return 'var(--accent-1)';
    case 'analysis': return 'var(--accent-2)';
    case 'building': return 'var(--accent-3)';
    case 'testing': return 'var(--accent-4)';
    default: return 'var(--status-success)';
  }
}

function SortableCard({
  item,
  area,
  onMove,
  onOpenCut,
  lang,
}: {
  item: DeliverableItem;
  area?: AreaTag;
  onMove: (id: string, next: DeliverableStage) => void;
  onOpenCut: (cutId: string) => void;
  lang: 'es' | 'en';
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const idx = STAGES.indexOf(item.stage);
  const prev = idx > 0 ? STAGES[idx - 1] : null;
  const next = idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1] : null;
  const col = stageColor(item.stage);

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`deal-card ${isDragging ? 'is-dragging' : ''}`}
      {...attributes}
      {...listeners}
      aria-label={item.title}
    >
      <div className="deal-card-top">
        <span className="deal-client">
          <span className="deal-client-dot" style={{ background: area?.color ?? 'var(--accent-1)' }}>
            {area?.initials ?? 'TS'}
          </span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.app}</span>
        </span>
      </div>

      <div style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.3 }}>{item.title}</div>
      <div className="deal-amount tabular">{formatHours(item.estimatedHours, 0)}</div>

      <div className="deal-prob-track">
        <div style={{ width: `${item.progressPct}%`, height: '100%', background: col, borderRadius: 999 }} />
      </div>

      <div className="deal-card-foot">
        <span>{area?.shortName ?? 'VÍA'}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
          {item.stage === 'done' ? <Trophy size={10} /> : <Clock size={10} />}
          {item.dueLabel}
        </span>
      </div>

      <div className="deal-kbd-bar" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" className="btn btn-ghost" style={{ padding: '2px 5px', fontSize: 10 }} disabled={!prev} aria-label="Prev stage" onClick={() => prev && onMove(item.id, prev)}>
          <ArrowLeft size={11} />
        </button>
        {item.linkedCutId ? (
          <button type="button" className="btn btn-ghost" style={{ padding: '2px 5px', fontSize: 10, color: 'var(--accent-1)' }} onClick={() => onOpenCut(item.linkedCutId!)}>
            {lang === 'es' ? 'Ver corte' : 'View sheet'}
          </button>
        ) : (
          <span className="tabular" style={{ fontSize: 10, color: 'var(--fg-muted)' }}>{item.progressPct}%</span>
        )}
        <button type="button" className="btn btn-ghost" style={{ padding: '2px 5px', fontSize: 10 }} disabled={!next} aria-label="Next stage" onClick={() => next && onMove(item.id, next)}>
          <ArrowRight size={11} />
        </button>
      </div>
    </article>
  );
}

function Column({
  stage,
  label,
  items,
  areas,
  onMove,
  onOpenCut,
  lang,
}: {
  stage: DeliverableStage;
  label: string;
  items: DeliverableItem[];
  areas: AreaTag[];
  onMove: (id: string, next: DeliverableStage) => void;
  onOpenCut: (cutId: string) => void;
  lang: 'es' | 'en';
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${stage}` });
  const totalHrs = items.reduce((s, i) => s + i.estimatedHours, 0);
  const col = stageColor(stage);

  return (
    <section ref={setNodeRef} className={`deal-column ${isOver ? 'is-over' : ''}`}>
      <div className="deal-col-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: col }} />
          <span>{label}</span>
          <span className="badge badge-neutral tabular" style={{ padding: '1px 6px', fontSize: 10.5 }}>{items.length}</span>
        </span>
        <strong className="tabular" style={{ fontSize: 11.5 }}>{formatHours(totalHrs, 0)}</strong>
      </div>
      <div className="deal-col-bar"><div style={{ width: '65%', height: '100%', background: col }} /></div>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
          {items.map((item) => (
            <SortableCard key={item.id} item={item} area={areas.find((a) => a.id === item.areaId)} onMove={onMove} onOpenCut={onOpenCut} lang={lang} />
          ))}
        </div>
      </SortableContext>
    </section>
  );
}

export function DealsPage() {
  const navigate = useNavigate();
  const lang = useTimesheetStore((s) => s.settings.lang);
  const deliverables = useTimesheetStore((s) => s.deliverables);
  const areas = useTimesheetStore((s) => s.areas);
  const addDeliverable = useTimesheetStore((s) => s.addDeliverable);
  const moveDeliverableStage = useTimesheetStore((s) => s.moveDeliverableStage);
  const t = DICT[lang].deals;

  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [app, setApp] = useState('Vía - Sistema de Diseño');
  const [hrs, setHrs] = useState('16');
  const [stage, setStage] = useState<DeliverableStage>('backlog');
  const [areaId, setAreaId] = useState('ar-via');
  const [banner, setBanner] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deliverables.filter((d) => {
      if (areaFilter !== 'all' && d.areaId !== areaFilter) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || d.app.toLowerCase().includes(q);
    });
  }, [deliverables, query, areaFilter]);

  const activeHrs = deliverables.filter((d) => d.stage !== 'done' && d.stage !== 'archived').reduce((s, d) => s + d.estimatedHours, 0);
  const weightedHrs = Math.round(deliverables.filter((d) => d.stage !== 'done').reduce((s, d) => s + (d.estimatedHours * d.progressPct) / 100, 0));
  const doneItems = deliverables.filter((d) => d.stage === 'done');
  const doneHrs = doneItems.reduce((s, d) => s + d.estimatedHours, 0);
  const rate = deliverables.length ? Math.round((doneItems.length / deliverables.length) * 100) : 0;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleMove = (id: string, target: DeliverableStage, idx?: number) => {
    const item = deliverables.find((d) => d.id === id);
    moveDeliverableStage(id, target, idx);
    if (target === 'done' && item) {
      setBanner(
        lang === 'es'
          ? `"${item.title}" marcado Entregado — borrador generado en Cortes.`
          : `"${item.title}" marked Delivered — draft created in Sheets.`,
      );
    }
  };

  const handleDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    if (!e.over) return;
    const overId = String(e.over.id);
    const id = String(e.active.id);
    if (overId.startsWith('col-')) {
      handleMove(id, overId.replace('col-', '') as DeliverableStage);
    } else {
      const targetItem = deliverables.find((d) => d.id === overId);
      if (targetItem) handleMove(id, targetItem.stage, targetItem.order);
    }
  };

  const dragItem = activeId ? deliverables.find((d) => d.id === activeId) : null;

  return (
    <div>
      <div className="page-header enter-group">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-subtitle">{t.subtitle}</p>
        </div>
        <div className="page-actions">
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)' }} />
            <input type="search" className="input" placeholder={t.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} style={{ paddingLeft: 34, borderRadius: 999, width: 190 }} />
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={15} /> {t.addItem}
          </button>
        </div>
      </div>

      {banner && (
        <div role="status" className="card" style={{ marginBottom: 14, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderColor: 'var(--accent-1)' }}>
          <span style={{ fontSize: 13 }}>{banner}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-accent btn-sm" onClick={() => navigate('/invoices')}>{DICT[lang].nav.invoices}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBanner(null)} aria-label="Dismiss"><X size={14} /></button>
          </div>
        </div>
      )}

      <div className="deals-kpis enter-group enter-delay-1">
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head"><span className="deals-kpi-icon" style={{ background: 'var(--accent-1-tint)', color: 'var(--accent-1)' }}><Layers size={14} /></span>{t.kpiActive}</div>
          <div className="deals-kpi-val tabular">{formatHours(activeHrs, 0)}</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head"><span className="deals-kpi-icon" style={{ background: 'var(--accent-2-tint)', color: 'var(--accent-2)' }}><TrendingUp size={14} /></span>{t.kpiWeighted}</div>
          <div className="deals-kpi-val tabular">{formatHours(weightedHrs, 0)}</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head"><span className="deals-kpi-icon" style={{ background: 'var(--status-success-bg)', color: 'var(--status-success)' }}><Trophy size={14} /></span>{t.kpiDone}</div>
          <div className="deals-kpi-val tabular">{formatHours(doneHrs, 0)}</div>
        </div>
        <div className="card deals-kpi-card">
          <div className="deals-kpi-head"><span className="deals-kpi-icon" style={{ background: 'var(--accent-3-tint)', color: 'var(--accent-3)' }}><Percent size={14} /></span>{t.kpiCompletion}</div>
          <div className="deals-kpi-val tabular">{rate}%</div>
        </div>
      </div>

      <div className="deals-filter-bar enter-group enter-delay-2">
        <div className="rep-pills">
          <button type="button" className={`btn btn-sm ${areaFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setAreaFilter('all')}>
            {t.everyone}
          </button>
          {areas.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`rep-avatar-btn ${areaFilter === a.id ? 'is-active' : ''}`}
              style={{ background: a.color }}
              title={a.name}
              onClick={() => setAreaFilter((cur) => (cur === a.id ? 'all' : a.id))}
            >
              {a.initials}
            </button>
          ))}
        </div>
      </div>

      <div className="deals-board-scroll enter-group enter-delay-3">
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="deals-board-grid">
            {STAGES.map((st) => (
              <Column
                key={st}
                stage={st}
                label={t.stages[st]}
                items={filtered.filter((d) => d.stage === st).sort((a, b) => a.order - b.order)}
                areas={areas}
                onMove={(id, nxt) => handleMove(id, nxt)}
                onOpenCut={(cutId) => navigate(`/invoices?cut=${cutId}`)}
                lang={lang}
              />
            ))}
          </div>
          <DragOverlay>
            {dragItem && (
              <div className="deal-card deal-card-overlay" style={{ width: 190 }}>
                <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{dragItem.app}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{dragItem.title}</div>
                <div className="deal-amount tabular">{formatHours(dragItem.estimatedHours, 0)}</div>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {addOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setAddOpen(false)}>
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>{t.addItem}</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddOpen(false)} aria-label="Close"><X size={16} /></button>
            </div>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim()) return;
                addDeliverable({
                  title,
                  app,
                  dependency: 'Secretaría de Administración',
                  category: 'Proyecto',
                  estimatedHours: Number(hrs) || 8,
                  stage,
                  areaId,
                  dueLabel: 'Dic 2026',
                });
                setTitle('');
                setAddOpen(false);
              }}
            >
              <input className="input" placeholder={lang === 'es' ? 'Título del entregable' : 'Deliverable title'} value={title} onChange={(e) => setTitle(e.target.value)} required />
              <input className="input" value={app} onChange={(e) => setApp(e.target.value)} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input type="number" min="1" className="input tabular" value={hrs} onChange={(e) => setHrs(e.target.value)} />
                <select className="select" value={stage} onChange={(e) => setStage(e.target.value as DeliverableStage)}>
                  {STAGES.map((st) => <option key={st} value={st}>{t.stages[st]}</option>)}
                </select>
              </div>
              <select className="select" value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setAddOpen(false)}>{lang === 'es' ? 'Cancelar' : 'Cancel'}</button>
                <button type="submit" className="btn btn-primary">{lang === 'es' ? 'Crear' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
