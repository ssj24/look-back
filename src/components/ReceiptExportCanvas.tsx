import type {
  ExportRatio,
  ExportThemeMode,
  ReceiptBoard,
} from '../types/receipt';
import { getExportSections } from '../utils/share';
import { ExportHolidayFrame } from './HolidayBackdrop';
import { ReceiptPaper } from './ReceiptPaper';
import { SectionPreviewBody } from './SectionPreviewBody';

interface ReceiptExportCanvasProps {
  board: ReceiptBoard;
  ratio: ExportRatio;
  themeMode: ExportThemeMode;
  selectedSectionIds?: Set<string>;
}

export function ReceiptExportCanvas({
  board,
  ratio,
  themeMode,
  selectedSectionIds,
}: ReceiptExportCanvasProps) {
  const isFixedFrame = ratio === 'story' || ratio === 'feed';
  const visibleSections = getExportSections(
    board,
    isFixedFrame ? selectedSectionIds : undefined
  );

  const themeClass =
    themeMode === 'light'
      ? 'receipt-force-light'
      : themeMode === 'dark'
        ? 'receipt-force-dark'
        : '';

  // Exact target aspect ratios:
  // story = 450 x 800 (9:16), feed = 450 x 562 (4:5), poster = 440 x auto
  const wrapperRatioClass =
    ratio === 'story'
      ? 'w-[450px] h-[800px] flex flex-col justify-center px-6 py-8'
      : ratio === 'feed'
        ? 'w-[450px] h-[562px] flex flex-col justify-center px-6 py-6'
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
          createdDate={board.createdDate}
          sectionCount={visibleSections.length}
          editableHeader={false}
          translucent
          compact={isFixedFrame}
          showServiceUrl={board.showServiceUrlInExport}
          showStamp={board.showStampInExport}
        >
          {visibleSections.length === 0 ? (
            <div className="py-8 text-center font-receipt text-xs text-[var(--ink-muted)]">
              표시할 섹션이 없습니다.
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 ${
                isFixedFrame ? 'gap-2.5' : 'gap-3'
              }`}
            >
              {visibleSections.map((section) => (
                <section
                  key={section.id}
                  className={`${
                    section.colSpan === 2 ? 'col-span-2' : 'col-span-1'
                  } ${
                    isFixedFrame ? 'pb-2' : 'pb-3'
                  } border-b border-dashed border-[var(--border-dash)] last:border-b-0 last:pb-0`}
                >
                  <div className="mb-1">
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
