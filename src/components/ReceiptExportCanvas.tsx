import type {
  ExportRatio,
  ExportThemeMode,
  ReceiptBoard,
} from '../types/receipt';
import { isSectionEmpty } from '../utils/share';
import { ExportHolidayFrame } from './HolidayBackdrop';
import { ReceiptPaper } from './ReceiptPaper';
import { SectionPreviewBody } from './SectionPreviewBody';

interface ReceiptExportCanvasProps {
  board: ReceiptBoard;
  ratio: ExportRatio;
  themeMode: ExportThemeMode;
}

export function ReceiptExportCanvas({
  board,
  ratio,
  themeMode,
}: ReceiptExportCanvasProps) {
  const visibleSections = board.hideEmptyInExport
    ? board.sections.filter((s) => !isSectionEmpty(s))
    : board.sections;

  const themeClass =
    themeMode === 'light'
      ? 'receipt-force-light'
      : themeMode === 'dark'
        ? 'receipt-force-dark'
        : '';

  const wrapperRatioClass =
    ratio === 'story'
      ? 'w-[420px] min-h-[746px] flex flex-col justify-center px-6 pt-11 pb-8'
      : ratio === 'feed'
        ? 'w-[440px] min-h-[550px] flex flex-col justify-center px-6 pt-10 pb-7'
        : 'w-[440px] px-6 pt-10 pb-7';

  return (
    <div
      className={`${themeClass} ${wrapperRatioClass} relative overflow-hidden cozy-holiday-bg text-[var(--ink-primary)] mx-auto`}
    >
      <ExportHolidayFrame />
      <div className="relative z-10 w-full">
        <ReceiptPaper
          year={board.year}
          nextYear={board.nextYear}
          nickname={board.nickname}
          orderNo={board.orderNo}
          sectionCount={visibleSections.length}
          editableHeader={false}
          translucent
        >
          {visibleSections.length === 0 ? (
            <div className="py-10 text-center font-receipt text-xs text-[var(--ink-muted)]">
              작성된 섹션이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {visibleSections.map((section) => (
                <section
                  key={section.id}
                  className={`${
                    section.colSpan === 2 ? 'col-span-2' : 'col-span-1'
                  } pb-3 border-b border-dashed border-[var(--border-dash)] last:border-b-0 last:pb-0`}
                >
                  <div className="mb-1.5">
                    <h2 className="text-xs font-bold tracking-tight text-[var(--ink-primary)]">
                      {section.title}
                    </h2>
                  </div>
                  <SectionPreviewBody section={section} />
                </section>
              ))}
            </div>
          )}
        </ReceiptPaper>
      </div>
    </div>
  );
}
