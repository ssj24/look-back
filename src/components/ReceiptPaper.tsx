import type { ReactNode } from 'react';

interface ReceiptPaperProps {
  year: number;
  nextYear: number;
  nickname: string;
  orderNo: string;
  createdDate: string;
  sectionCount: number;
  editableHeader?: boolean;
  translucent?: boolean;
  compact?: boolean;
  showServiceUrl?: boolean;
  showStamp?: boolean;
  onNicknameChange?: (val: string) => void;
  children: ReactNode;
  className?: string;
}

const BARCODE_WEIGHTS = [
  2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 2, 1, 3, 1,
  1, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1,
];

function ReceiptBarcode({ compact = false }: { compact?: boolean }) {
  let x = 0;
  const rects: { x: number; w: number }[] = [];
  BARCODE_WEIGHTS.forEach((w, idx) => {
    if (idx % 2 === 0) {
      rects.push({ x, w });
    }
    x += w;
  });

  return (
    <svg
      viewBox={`0 0 ${x} 28`}
      className={`${compact ? 'h-5 w-36' : 'h-7 w-48'} mx-auto text-[var(--ink-primary)]`}
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={0}
          width={r.w}
          height={28}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

const TEETH_COUNT = 28;
const TOOTH_HEIGHT = 5;

const RECEIPT_CLIP_PATH = (() => {
  const pts: string[] = [];
  const step = 100 / TEETH_COUNT;
  // Top zigzag edge: left -> right
  pts.push(`0% ${TOOTH_HEIGHT}px`);
  for (let i = 0; i < TEETH_COUNT; i++) {
    const peak = ((i + 0.5) * step).toFixed(3);
    const valley = ((i + 1) * step).toFixed(3);
    pts.push(`${peak}% 0px`);
    pts.push(`${valley}% ${TOOTH_HEIGHT}px`);
  }
  // Bottom zigzag edge: right -> left
  pts.push(`100% calc(100% - ${TOOTH_HEIGHT}px)`);
  for (let i = TEETH_COUNT; i > 0; i--) {
    const peak = ((i - 0.5) * step).toFixed(3);
    const valley = ((i - 1) * step).toFixed(3);
    pts.push(`${peak}% 100%`);
    pts.push(`${valley}% calc(100% - ${TOOTH_HEIGHT}px)`);
  }
  return `polygon(${pts.join(', ')})`;
})();

function VintageStamp({
  year,
  compact = false,
}: {
  year: number;
  compact?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex flex-col items-center justify-center rounded-full border-2 border-[var(--danger)] text-[var(--danger)] opacity-75 -rotate-12 ${
        compact ? 'w-14 h-14' : 'w-[68px] h-[68px]'
      }`}
    >
      <div className="w-[calc(100%-6px)] h-[calc(100%-6px)] rounded-full border border-dashed border-[var(--danger)] flex flex-col items-center justify-center leading-none px-1">
        <span className="font-receipt text-[8px] font-bold tracking-[0.14em] uppercase">
          SETTLED
        </span>
        <span className="font-receipt text-[11px] font-bold tracking-wider my-0.5">
          {year}
        </span>
        <span className="text-[8px] font-bold tracking-tight">정산 완료</span>
      </div>
    </div>
  );
}

export function ReceiptPaper({
  year,
  nextYear,
  nickname,
  orderNo,
  createdDate,
  sectionCount,
  editableHeader = false,
  translucent = false,
  compact = false,
  showServiceUrl = true,
  showStamp = true,
  onNicknameChange,
  children,
  className = '',
}: ReceiptPaperProps) {
  return (
    <div
      className={`w-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.18)] ${
        translucent ? 'receipt-glass-mode' : ''
      } ${className}`}
    >
      <div
        style={{ clipPath: RECEIPT_CLIP_PATH }}
        className={`bg-[var(--receipt-surface)] text-[var(--ink-primary)] ${
          compact ? 'px-4 py-5' : 'px-4 sm:px-6 py-7'
        } ${translucent ? 'backdrop-blur-md' : ''}`}
      >
        {/* Receipt Top Header */}
        <header
          className={`text-center ${
            compact ? 'pb-2.5' : 'pb-4'
          } border-b border-dashed border-[var(--border-dash)]`}
        >
          <div className="font-receipt text-[11px] tracking-[0.2em] text-[var(--ink-secondary)] uppercase">
            ★ YEAR-END SETTLEMENT ★
          </div>
          <h1
            className={`${
              compact ? 'text-lg' : 'text-xl sm:text-2xl'
            } font-bold tracking-tight mt-0.5`}
          >
            {year} 연말 정산 영수증
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            {nextYear} 새해 주문서 포함
          </p>
          <div
            className={`${
              compact ? 'mt-2 pt-1.5' : 'mt-3 pt-2'
            } flex flex-wrap items-center justify-between gap-2 text-xs font-receipt text-[var(--ink-secondary)] border-t border-dashed border-[var(--border-dash)]`}
          >
            <span>ORDER #{orderNo}</span>
            <span>DATE {createdDate}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 text-xs font-receipt">
            <span className="text-[var(--ink-secondary)]">GUEST</span>
            {editableHeader && onNicknameChange ? (
              <input
                type="text"
                value={nickname}
                onChange={(e) => onNicknameChange(e.target.value)}
                placeholder="이름 또는 닉네임 입력"
                aria-label="작성자 이름 또는 닉네임"
                className="text-right font-receipt text-base sm:text-xs font-bold bg-transparent border-b border-dashed border-[var(--border-dash)] focus:border-[var(--ink-primary)] focus:outline-none px-1 py-0.5 w-44 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] placeholder:font-normal"
              />
            ) : (
              <span className="font-bold uppercase tracking-wide">
                {nickname.trim() || 'ANONYMOUS'}
              </span>
            )}
          </div>
        </header>

        {/* Main Sections Grid */}
        <div className={compact ? 'py-2.5' : 'py-4'}>{children}</div>

        {/* Receipt Footer */}
        <footer
          className={`${
            compact ? 'pt-2.5 space-y-1.5' : 'pt-4 space-y-2'
          } border-t border-dashed border-[var(--border-dash)] text-center`}
        >
          <div className="flex items-center justify-between font-receipt text-xs text-[var(--ink-secondary)]">
            <span>TOTAL SECTIONS</span>
            <span className="font-bold text-[var(--ink-primary)]">
              {sectionCount} ITEMS
            </span>
          </div>
          {!compact && (
            <div className="flex items-center justify-between font-receipt text-xs text-[var(--ink-secondary)]">
              <span>TOTAL MEMORIES</span>
              <span className="font-bold text-[var(--ink-primary)]">
                365 DAYS
              </span>
            </div>
          )}
          <div
            className={`relative ${
              compact ? 'pt-2 space-y-1' : 'pt-3 space-y-1.5'
            } border-t border-dashed border-[var(--border-dash)]`}
          >
            {showStamp && (
              <div className="absolute right-0 -top-6 sm:right-1 sm:-top-7">
                <VintageStamp year={year} compact={compact} />
              </div>
            )}
            <ReceiptBarcode compact={compact} />
            <div className="font-receipt text-[11px] tracking-[0.16em] text-[var(--ink-secondary)]">
              THANK YOU FOR {year} · HELLO {nextYear}
            </div>
            <div className="font-receipt text-[11px] text-[var(--ink-muted)]">
              {showServiceUrl
                ? 'look-back-psi.vercel.app'
                : 'LOOK BACK · YEAR-END RECEIPT'}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
