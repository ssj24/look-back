import { useRef, useState } from 'react';
import { Download, Moon, PenLine, Sun } from 'lucide-react';
import type { ReceiptBoard } from '../types/receipt';
import { captureNodeToPng, downloadDataUrl } from '../utils/capture';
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async () => {
    if (!captureRef.current) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const dataUrl = await captureNodeToPng(captureRef.current);
      downloadDataUrl(
        dataUrl,
        `lookback-${board.year}-${board.nextYear}-shared.png`
      );
    } catch {
      setErrorMsg('이미지 저장에 실패했습니다. 잠시 후 다시 시도해주세요.');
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
              className="min-w-9 min-h-9 inline-flex items-center justify-center rounded-md bg-[var(--bg-receipt)] text-[var(--ink-primary)] border border-[var(--border-solid)] cursor-pointer"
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
              className="min-h-9 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] text-[var(--ink-primary)] border border-[var(--border-solid)] disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG 저장
            </button>
            <button
              type="button"
              onClick={onCreateOwn}
              className="min-h-9 inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] cursor-pointer"
            >
              <PenLine className="w-3.5 h-3.5" />
              나도 만들기
            </button>
          </div>
        </div>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="relative z-20 mx-auto mt-3 px-4 py-2 rounded-full bg-red-900/85 text-white text-xs border border-red-400/30"
        >
          {errorMsg}
        </div>
      )}

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center py-10 px-3 overflow-x-auto">
        <div ref={captureRef}>
          <ReceiptExportCanvas board={board} ratio="poster" themeMode="auto" />
        </div>
      </main>
    </div>
  );
}
