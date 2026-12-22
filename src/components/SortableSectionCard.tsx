import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowUp,
  Columns2,
  GripVertical,
  RectangleHorizontal,
  Trash2,
} from 'lucide-react';
import type { SectionData, SectionItem } from '../types/receipt';
import { SectionEditorBody } from './SectionEditorBody';

interface SortableSectionCardProps {
  section: SectionItem;
  index: number;
  total: number;
  onUpdateData: (data: SectionData) => void;
  onUpdateTitle: (title: string) => void;
  onToggleSpan: () => void;
  onMove: (dir: 'up' | 'down') => void;
  onDelete: () => void;
}

export function SortableSectionCard({
  section,
  index,
  total,
  onUpdateData,
  onUpdateTitle,
  onToggleSpan,
  onMove,
  onDelete,
}: SortableSectionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const spanClass =
    section.colSpan === 2 ? 'col-span-2' : 'col-span-2 sm:col-span-1';

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`${spanClass} group rounded-lg border border-dashed border-[var(--border-dash)] bg-[var(--receipt-surface)] p-3 transition-shadow ${
        isDragging ? 'opacity-70 shadow-lg z-20 ring-1 ring-[var(--ink-primary)]' : ''
      }`}
    >
      {/* Top toolbar row */}
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-dashed border-[var(--border-dash)]">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`${section.title} 순서 드래그`}
            title="드래그하여 순서 변경"
            className="p-1 -ml-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-grab active:cursor-grabbing touch-none shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={section.title}
            onChange={(e) => onUpdateTitle(e.target.value)}
            aria-label="섹션 제목"
            className="min-w-0 flex-1 bg-transparent font-bold text-sm text-[var(--ink-primary)] focus:outline-none focus:underline decoration-dashed underline-offset-4 truncate"
          />
        </div>

        {/* Layout & Delete Controls */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSpan}
            title={
              section.colSpan === 2
                ? '반폭(1칸)으로 전환'
                : '전체폭(2칸)으로 전환'
            }
            aria-label={
              section.colSpan === 2
                ? '반폭 레이아웃으로 변경'
                : '전체폭 레이아웃으로 변경'
            }
            className="hidden sm:inline-flex p-1 rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] cursor-pointer"
          >
            {section.colSpan === 2 ? (
              <Columns2 className="w-3.5 h-3.5" />
            ) : (
              <RectangleHorizontal className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onMove('up')}
            disabled={index === 0}
            title="위로 이동"
            aria-label="섹션 위로 이동"
            className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove('down')}
            disabled={index === total - 1}
            title="아래로 이동"
            aria-label="섹션 아래로 이동"
            className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="섹션 삭제"
            aria-label={`${section.title} 삭제`}
            className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--danger)] hover:bg-[var(--bg-inset)] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Section Editor Input Body */}
      <SectionEditorBody section={section} onChange={onUpdateData} />
    </article>
  );
}
