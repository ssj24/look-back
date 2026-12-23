import { useEffect } from 'react';
import { Undo2, X } from 'lucide-react';

interface UndoToastProps {
  label: string | null;
  count: number;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ label, count, onUndo, onDismiss }: UndoToastProps) {
  useEffect(() => {
    if (!label) return;
    const timer = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(timer);
  }, [label, count, onDismiss]);

  if (!label) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] shadow-xl text-xs"
    >
      <span className="max-w-48 truncate">{label}</span>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex items-center gap-1 font-bold underline underline-offset-2 cursor-pointer shrink-0"
      >
        <Undo2 className="w-3.5 h-3.5" />
        실행 취소{count > 1 ? ` (${count})` : ''}
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="알림 닫기"
        className="min-w-6 min-h-6 inline-flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
