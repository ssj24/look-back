import type { ReactNode } from 'react';

interface ReceiptPaperProps {
  year: number;
  nextYear: number;
  nickname: string;
  orderNo: string;
  sectionCount: number;
  editableHeader?: boolean;
  translucent?: boolean;
  onNicknameChange?: (val: string) => void;
  children: ReactNode;
  className?: string;
}

const BARCODE_WEIGHTS = [
  2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 2, 1, 3, 1,
  1, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1,
];

function ReceiptBarcode() {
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
      className="h-7 w-48 mx-auto text-[var(--ink-primary)]"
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

export function ReceiptPaper({
  year,
  nextYear,
  nickname,
  orderNo,
  sectionCount,
  editableHeader = false,
  translucent = false,
  onNicknameChange,
  children,
  className = '',
}: ReceiptPaperProps) {
  const today = new Date();
  const formattedDate = `${today.getFullYear()}.${String(
    today.getMonth() + 1
  ).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

  return (
    <div
      className={`w-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.18)] ${
        translucent ? 'receipt-glass-mode' : ''
      } ${className}`}
    >
      <div className="receipt-tooth-top" aria-hidden="true" />
      <div
        className={`bg-[var(--receipt-surface)] text-[var(--ink-primary)] px-4 sm:px-6 py-5 border-x border-[var(--border-solid)] ${
          translucent ? 'backdrop-blur-md' : ''
        }`}
      >
        {/* Receipt Top Header */}
        <header className="text-center pb-4 border-b border-dashed border-[var(--border-dash)]">
          <div className="font-receipt text-xs tracking-[0.2em] text-[var(--ink-secondary)] uppercase">
            ★ YEAR-END SETTLEMENT ★
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-1">
            {year} 연말 정산 영수증
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            {nextYear} 새해 주문서 포함
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-receipt text-[var(--ink-secondary)] pt-2 border-t border-dashed border-[var(--border-dash)]">
            <span>ORDER #{orderNo}</span>
            <span>DATE {formattedDate}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs font-receipt">
            <span className="text-[var(--ink-secondary)]">GUEST</span>
            {editableHeader && onNicknameChange ? (
              <input
                type="text"
                value={nickname}
                onChange={(e) => onNicknameChange(e.target.value)}
                placeholder="이름 또는 닉네임 입력"
                aria-label="작성자 이름 또는 닉네임"
                className="text-right font-receipt font-bold bg-transparent border-b border-dashed border-[var(--border-dash)] focus:border-[var(--ink-primary)] focus:outline-none px-1 py-0.5 w-44 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] placeholder:font-normal"
              />
            ) : (
              <span className="font-bold uppercase tracking-wide">
                {nickname.trim() || 'ANONYMOUS'}
              </span>
            )}
          </div>
        </header>

        {/* Main Sections Grid */}
        <div className="py-4">{children}</div>

        {/* Receipt Footer */}
        <footer className="pt-4 border-t border-dashed border-[var(--border-dash)] text-center space-y-2">
          <div className="flex items-center justify-between font-receipt text-xs text-[var(--ink-secondary)]">
            <span>TOTAL SECTIONS</span>
            <span className="font-bold text-[var(--ink-primary)]">
              {sectionCount} ITEMS
            </span>
          </div>
          <div className="flex items-center justify-between font-receipt text-xs text-[var(--ink-secondary)]">
            <span>TOTAL MEMORIES</span>
            <span className="font-bold text-[var(--ink-primary)]">
              365 DAYS
            </span>
          </div>
          <div className="pt-3 border-t border-dashed border-[var(--border-dash)] space-y-1.5">
            <ReceiptBarcode />
            <div className="font-receipt text-xs tracking-[0.18em] text-[var(--ink-secondary)]">
              THANK YOU FOR {year} · HELLO {nextYear}
            </div>
            <div className="font-receipt text-[11px] text-[var(--ink-muted)]">
              LOOK BACK · YEAR-END RECEIPT
            </div>
          </div>
        </footer>
      </div>
      <div className="receipt-tooth-bottom" aria-hidden="true" />
    </div>
  );
}
