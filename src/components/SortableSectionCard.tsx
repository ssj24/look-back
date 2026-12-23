import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowUp,
  Columns2,
  Eye,
  EyeOff,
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
  onToggleHidden: () => void;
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
  onToggleHidden,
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
        section.hiddenInExport ? 'opacity-65' : ''
      } ${
        isDragging
          ? 'opacity-75 shadow-lg z-20 ring-1 ring-[var(--ink-primary)]'
          : ''
      }`}
    >
      {/* Controls row: separated from title so title NEVER truncates even in 2-col layout */}
      <div className="flex items-center justify-between gap-1 -mt-1 mb-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`${section.title} 순서 드래그`}
            title="드래그하여 순서 변경"
            className="min-w-8 min-h-8 -ml-1.5 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] cursor-grab active:cursor-grabbing touch-none"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          {section.hiddenInExport && (
            <span className="font-receipt text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--ink-secondary)]">
              공유 제외
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onToggleHidden}
            aria-pressed={Boolean(section.hiddenInExport)}
            title={
              section.hiddenInExport
                ? '공유/저장 시 다시 포함하기'
                : '공유/저장 시 이 섹션만 숨기기'
            }
            aria-label={
              section.hiddenInExport
                ? `${section.title} 공유에 포함`
                : `${section.title} 공유에서 제외`
            }
            className={`min-w-8 min-h-8 inline-flex items-center justify-center rounded hover:bg-[var(--bg-inset)] cursor-pointer ${
              section.hiddenInExport
                ? 'text-[var(--accent)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {section.hiddenInExport ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleSpan}
            aria-pressed={section.colSpan === 1}
            title={
              section.colSpan === 2
                ? '반폭(1칸)으로 전환'
                : '전체폭(2칸)으로 전환'
            }
            aria-label={
              section.colSpan === 2
                ? `${section.title} 반폭 레이아웃으로 변경`
                : `${section.title} 전체폭 레이아웃으로 변경`
            }
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] cursor-pointer"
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
            aria-label={`${section.title} 위로 이동`}
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove('down')}
            disabled={index === total - 1}
            title="아래로 이동"
            aria-label={`${section.title} 아래로 이동`}
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="섹션 삭제"
            aria-label={`${section.title} 삭제`}
            className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--danger)] hover:bg-[var(--bg-inset)] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Dedicated full-width Title row (never truncated) */}
      <div className="pb-2 mb-2.5 border-b border-dashed border-[var(--border-dash)]">
        <input
          type="text"
          value={section.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          aria-label="섹션 제목"
          className="w-full bg-transparent font-bold text-base sm:text-sm text-[var(--ink-primary)] focus:outline-none focus:underline decoration-dashed underline-offset-4"
        />
      </div>

      {/* Section Editor Input Body */}
      <SectionEditorBody section={section} onChange={onUpdateData} />
    </article>
  );
}
