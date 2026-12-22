import { useRef, useState } from 'react';
import { domToPng } from 'modern-screenshot';
import { Download, Moon, PenLine, Sun } from 'lucide-react';
import type { ReceiptBoard } from '../types/receipt';
import type { ResolvedColorScheme } from '../utils/theme';
import { HolidayBackdrop } from './HolidayBackdrop';
import { ReceiptExportCanvas } from './ReceiptExportCanvas';

interface SharedViewProps {
  board: ReceiptBoard;
  colorScheme: ResolvedColorScheme;
  onToggleColorScheme: () => void;
  onCreateOwn: () => void;
}

export function SharedView({
  board,
  colorScheme,
  onToggleColorScheme,
  onCreateOwn,
}: SharedViewProps) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!captureRef.current) return;
    setSaving(true);
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const dataUrl = await domToPng(captureRef.current, { scale: 2 });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `lookback-${board.year}-${board.nextYear}-shared.png`;
      a.click();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col relative cozy-holiday-bg">
      <HolidayBackdrop />
      <header className="sticky top-0 z-30 border-b border-white/15 bg-black/45 text-[#f6f1e7] backdrop-blur-md">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="font-receipt text-xs sm:text-sm font-bold tracking-wider truncate">
            LOOK BACK · 공유된 영수증
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleColorScheme}
              aria-label="다크모드 전환"
              className="p-1.5 rounded-md bg-[var(--bg-receipt)] border border-[var(--border-solid)] cursor-pointer"
            >
              {colorScheme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG 저장
            </button>
            <button
              type="button"
              onClick={onCreateOwn}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] cursor-pointer"
            >
              <PenLine className="w-3.5 h-3.5" />
              나도 만들기
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center py-10 px-3 overflow-x-auto">
        <div ref={captureRef}>
          <ReceiptExportCanvas board={board} ratio="poster" themeMode="auto" />
        </div>
      </main>
    </div>
  );
}
