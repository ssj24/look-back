import { useEffect } from 'react';
import { Undo2, X } from 'lucide-react';

interface UndoToastProps {
  title: string | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ title, onUndo, onDismiss }: UndoToastProps) {
  useEffect(() => {
    if (!title) return;
    const timer = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [title, onDismiss]);

  if (!title) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] shadow-xl text-xs"
    >
      <span className="max-w-48 truncate">“{title}” 삭제됨</span>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex items-center gap-1 font-bold underline underline-offset-2 cursor-pointer"
      >
        <Undo2 className="w-3.5 h-3.5" />
        실행 취소
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="알림 닫기"
        className="opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
