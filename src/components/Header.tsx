import { Moon, RotateCcw, Share2, Sparkles, Sun } from 'lucide-react';
import type { ResolvedColorScheme } from '../utils/theme';

interface HeaderProps {
  colorScheme: ResolvedColorScheme;
  minimal?: boolean;
  onToggleColorScheme: () => void;
  onLoadSample: () => void;
  onReset: () => void;
  onOpenExport: () => void;
}

export function Header({
  colorScheme,
  minimal = false,
  onToggleColorScheme,
  onLoadSample,
  onReset,
  onOpenExport,
}: HeaderProps) {
  return (
    <header
      className={`sticky top-0 z-30 transition-colors ${
        minimal
          ? 'bg-transparent border-b border-transparent text-[#f6f1e7]'
          : 'border-b border-white/15 bg-black/45 text-[#f6f1e7] backdrop-blur-md'
      }`}
    >
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-receipt font-bold text-sm tracking-wider truncate text-[#fcf8ef]">
            LOOK BACK
          </span>
          <span className="hidden sm:inline-block font-receipt text-[11px] px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[#e7dfd2]">
            2026 → 2027
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onLoadSample}
            title="예시 데이터 채워보기"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">예시 채우기</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="초기화"
            aria-label="전체 초기화"
            className="p-1.5 rounded-md bg-[var(--bg-receipt)] border border-[var(--border-solid)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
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
              colorScheme === 'dark'
                ? '라이트 모드로 전환'
                : '다크 모드로 전환'
            }
            className="p-1.5 rounded-md bg-[var(--bg-receipt)] border border-[var(--border-solid)] text-[var(--ink-primary)] hover:opacity-80 cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:opacity-90 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>저장 · 공유</span>
          </button>
        </div>
      </div>
    </header>
  );
}
