import { Check, Moon, RotateCcw, Share2, Sparkles, Sun } from 'lucide-react';
import type { ResolvedColorScheme } from '../utils/theme';

interface HeaderProps {
  colorScheme: ResolvedColorScheme;
  savedPulse: boolean;
  onToggleColorScheme: () => void;
  onLoadSample: () => void;
  onReset: () => void;
  onOpenExport: () => void;
}

export function Header({
  colorScheme,
  savedPulse,
  onToggleColorScheme,
  onLoadSample,
  onReset,
  onOpenExport,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-black/45 text-[#f6f1e7] backdrop-blur-md">
      <div className="max-w-2xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-receipt font-bold text-sm tracking-wider truncate text-[#fcf8ef]">
            LOOK BACK
          </span>
          <span
            className={`hidden sm:inline-flex items-center gap-1 font-receipt text-[11px] px-2 py-0.5 rounded-full border transition-opacity ${
              savedPulse
                ? 'bg-white/15 border-white/25 text-[#fcf8ef] opacity-100'
                : 'bg-white/10 border-white/15 text-[#e7dfd2] opacity-80'
            }`}
          >
            <Check className="w-3 h-3" />
            저장됨
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onLoadSample}
            title="예시 데이터 채워보기"
            aria-label="예시 데이터 채워보기"
            className="min-h-9 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">예시 채우기</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="초기화"
            aria-label="전체 초기화"
            className="min-w-9 min-h-9 inline-flex items-center justify-center rounded-md bg-[var(--bg-receipt)] border border-[var(--border-solid)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleColorScheme}
            aria-label={
              colorScheme === 'dark'
                ? '라이트 영수증 모드로 전환'
                : '다크 영수증 모드로 전환'
            }
            title={
              colorScheme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'
            }
            className="min-w-9 min-h-9 inline-flex items-center justify-center rounded-md bg-[var(--bg-receipt)] border border-[var(--border-solid)] text-[var(--ink-primary)] hover:opacity-80 cursor-pointer"
          >
            {colorScheme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:opacity-90 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>저장 · 공유</span>
          </button>
        </div>
      </div>
    </header>
  );
}
