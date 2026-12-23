import LZString from 'lz-string';
import type {
  AwardsData,
  BalanceData,
  ListData,
  LongTextData,
  RatingData,
  ReceiptBoard,
  SectionCategory,
  SectionItem,
  SectionType,
  ShortTextData,
  TagsData,
  TwoColumnData,
} from '../types/receipt';

const SHARE_PREFIX = '#share=';

const VALID_TYPES = new Set<SectionType>([
  'short-text',
  'long-text',
  'list',
  'tags',
  'rating',
  'balance',
  'awards',
  'two-column',
]);

const VALID_CATEGORIES = new Set<SectionCategory>([
  'retrospect',
  'plan',
  'custom',
]);

export function formatDateYMD(date = new Date()): string {
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}.${String(date.getDate()).padStart(2, '0')}`;
}

export function isSectionEmpty(section: SectionItem): boolean {
  switch (section.type) {
    case 'short-text':
      return !(section.data as ShortTextData).text?.trim();
    case 'long-text':
      return !(section.data as LongTextData).text?.trim();
    case 'list':
      return (section.data as ListData).items.every(
        (item) => !item.text?.trim()
      );
    case 'tags':
      return (section.data as TagsData).tags.length === 0;
    case 'rating': {
      const r = section.data as RatingData;
      return !r.touched && !r.note?.trim();
    }
    case 'balance': {
      const b = section.data as BalanceData;
      return !b.touched;
    }
    case 'awards':
      return (section.data as AwardsData).rows.every((r) => !r.value?.trim());
    case 'two-column': {
      const d = section.data as TwoColumnData;
      return (
        d.leftItems.every((x) => !x?.trim()) &&
        d.rightItems.every((x) => !x?.trim())
      );
    }
  }
}

export function hasBoardUserContent(board: ReceiptBoard): boolean {
  if (board.nickname.trim()) return true;
  return board.sections.some((s) => !isSectionEmpty(s));
}

export function getExportSections(
  board: ReceiptBoard,
  selectedIds?: Set<string>
): SectionItem[] {
  return board.sections.filter((s) => {
    if (s.hiddenInExport) return false;
    if (selectedIds && !selectedIds.has(s.id)) return false;
    if (board.hideEmptyInExport && isSectionEmpty(s)) return false;
    return true;
  });
}

function sanitizeSection(raw: unknown): SectionItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const type = obj.type as SectionType;
  if (!VALID_TYPES.has(type)) return null;

  const id =
    typeof obj.id === 'string' && obj.id.trim()
      ? obj.id
      : `sec-${Math.random().toString(36).slice(2, 8)}`;
  const category = VALID_CATEGORIES.has(obj.category as SectionCategory)
    ? (obj.category as SectionCategory)
    : 'custom';
  const title = typeof obj.title === 'string' ? obj.title : '제목 없음';
  const code = typeof obj.code === 'string' ? obj.code : 'NOTE';
  const colSpan: 1 | 2 = obj.colSpan === 1 ? 1 : 2;
  const hiddenInExport = Boolean(obj.hiddenInExport);
  const rawData = (obj.data && typeof obj.data === 'object'
    ? obj.data
    : {}) as Record<string, unknown>;

  let data: SectionItem['data'];
  switch (type) {
    case 'short-text':
    case 'long-text':
      data = { text: typeof rawData.text === 'string' ? rawData.text : '' };
      break;
    case 'tags':
      data = {
        tags: Array.isArray(rawData.tags)
          ? rawData.tags.filter((t): t is string => typeof t === 'string')
          : [],
      };
      break;
    case 'rating':
      data = {
        score:
          typeof rawData.score === 'number' && Number.isFinite(rawData.score)
            ? rawData.score
            : 85,
        maxScore:
          typeof rawData.maxScore === 'number' && rawData.maxScore > 0
            ? rawData.maxScore
            : 100,
        note: typeof rawData.note === 'string' ? rawData.note : '',
        touched:
          typeof rawData.touched === 'boolean'
            ? rawData.touched
            : typeof rawData.note === 'string' && rawData.note.trim().length > 0,
      };
      break;
    case 'balance':
      data = {
        touched: Boolean(rawData.touched),
        items: Array.isArray(rawData.items)
          ? rawData.items
              .filter((it): it is Record<string, unknown> =>
                Boolean(it && typeof it === 'object')
              )
              .map((it, i) => ({
                label:
                  typeof it.label === 'string' && it.label.trim()
                    ? it.label
                    : `영역 ${i + 1}`,
                score:
                  typeof it.score === 'number' && Number.isFinite(it.score)
                    ? Math.max(1, Math.min(5, Math.round(it.score)))
                    : 3,
              }))
          : [
              { label: '일·학업', score: 3 },
              { label: '건강', score: 3 },
              { label: '관계', score: 3 },
            ],
      };
      break;
    case 'list':
      data = {
        checkable: Boolean(rawData.checkable),
        items: Array.isArray(rawData.items)
          ? rawData.items
              .filter((it): it is Record<string, unknown> =>
                Boolean(it && typeof it === 'object')
              )
              .map((it, i) => ({
                id:
                  typeof it.id === 'string' && it.id
                    ? it.id
                    : `${id}-it-${i}`,
                text: typeof it.text === 'string' ? it.text : '',
                checked: Boolean(it.checked),
              }))
          : [{ id: `${id}-it-0`, text: '', checked: false }],
      };
      break;
    case 'awards':
      data = {
        rows: Array.isArray(rawData.rows)
          ? rawData.rows
              .filter((r): r is Record<string, unknown> =>
                Boolean(r && typeof r === 'object')
              )
              .map((r, i) => ({
                label:
                  typeof r.label === 'string' ? r.label : `항목 ${i + 1}`,
                value: typeof r.value === 'string' ? r.value : '',
              }))
          : [{ label: '항목 1', value: '' }],
      };
      break;
    case 'two-column':
      data = {
        leftLabel:
          typeof rawData.leftLabel === 'string' ? rawData.leftLabel : 'MORE',
        rightLabel:
          typeof rawData.rightLabel === 'string' ? rawData.rightLabel : 'LESS',
        leftItems: Array.isArray(rawData.leftItems)
          ? rawData.leftItems.filter((x): x is string => typeof x === 'string')
          : [''],
        rightItems: Array.isArray(rawData.rightItems)
          ? rawData.rightItems.filter((x): x is string => typeof x === 'string')
          : [''],
      };
      break;
  }

  return {
    id,
    presetId: typeof obj.presetId === 'string' ? obj.presetId : undefined,
    category,
    type,
    code,
    title,
    subtitle: typeof obj.subtitle === 'string' ? obj.subtitle : undefined,
    colSpan,
    hiddenInExport,
    data,
  };
}

export function sanitizeBoard(raw: unknown): ReceiptBoard | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.sections)) return null;

  const sections = obj.sections
    .map(sanitizeSection)
    .filter((s): s is SectionItem => s !== null);

  return {
    year:
      typeof obj.year === 'number' && Number.isFinite(obj.year)
        ? obj.year
        : 2026,
    nextYear:
      typeof obj.nextYear === 'number' && Number.isFinite(obj.nextYear)
        ? obj.nextYear
        : 2027,
    nickname: typeof obj.nickname === 'string' ? obj.nickname : '',
    orderNo:
      typeof obj.orderNo === 'string' && obj.orderNo.trim()
        ? obj.orderNo
        : '2026-0000',
    createdDate:
      typeof obj.createdDate === 'string' && obj.createdDate.trim()
        ? obj.createdDate
        : formatDateYMD(),
    sections,
    hideEmptyInExport:
      typeof obj.hideEmptyInExport === 'boolean' ? obj.hideEmptyInExport : true,
    showServiceUrlInExport:
      typeof obj.showServiceUrlInExport === 'boolean'
        ? obj.showServiceUrlInExport
        : true,
    showStampInExport:
      typeof obj.showStampInExport === 'boolean' ? obj.showStampInExport : true,
  };
}

export function encodeShareUrl(
  board: ReceiptBoard,
  selectedIds?: Set<string>
): string {
  const payload: ReceiptBoard = {
    ...board,
    sections: getExportSections(board, selectedIds).map((s) => ({
      ...s,
      hiddenInExport: false,
    })),
  };
  const compressed = LZString.compressToEncodedURIComponent(
    JSON.stringify(payload)
  );
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${SHARE_PREFIX}${compressed}`;
}

export type ShareDecodeResult =
  | { status: 'none' }
  | { status: 'ok'; board: ReceiptBoard }
  | { status: 'invalid' };

export function decodeShareHash(hash: string): ShareDecodeResult {
  if (!hash.startsWith(SHARE_PREFIX)) return { status: 'none' };
  try {
    const raw = hash.slice(SHARE_PREFIX.length);
    if (!raw) return { status: 'invalid' };
    const json = LZString.decompressFromEncodedURIComponent(raw);
    if (!json) return { status: 'invalid' };
    const parsed = JSON.parse(json);
    const board = sanitizeBoard(parsed);
    if (!board) return { status: 'invalid' };
    return { status: 'ok', board };
  } catch {
    return { status: 'invalid' };
  }
}

export function buildTextSummary(
  board: ReceiptBoard,
  selectedIds?: Set<string>
): string {
  const lines: string[] = [];
  lines.push(
    `★ ${board.year} 연말 정산 영수증 (${board.nextYear} 새해 주문서 포함) ★`
  );
  lines.push(
    `GUEST: ${board.nickname.trim() || 'ANONYMOUS'} · ORDER #${board.orderNo} · DATE ${board.createdDate}`
  );
  lines.push('----------------------------------------');

  const sections = getExportSections(board, selectedIds);

  for (const s of sections) {
    lines.push(`\n[${s.code}] ${s.title}`);
    switch (s.type) {
      case 'short-text':
      case 'long-text': {
        const text = (s.data as ShortTextData | LongTextData).text.trim();
        if (text) lines.push(text);
        break;
      }
      case 'tags': {
        const tags = (s.data as TagsData).tags;
        if (tags.length) lines.push(tags.map((t) => `#${t}`).join(' '));
        break;
      }
      case 'rating': {
        const r = s.data as RatingData;
        lines.push(`${r.score} / ${r.maxScore}${r.note ? ` — ${r.note}` : ''}`);
        break;
      }
      case 'balance': {
        const b = s.data as BalanceData;
        b.items.forEach((it) => {
          const filled = '★'.repeat(it.score) + '☆'.repeat(5 - it.score);
          lines.push(`- ${it.label}: ${filled} (${it.score}/5)`);
        });
        break;
      }
      case 'list': {
        const l = s.data as ListData;
        l.items
          .filter((i) => i.text.trim())
          .forEach((i, idx) => {
            const prefix = l.checkable
              ? i.checked
                ? '[x]'
                : '[ ]'
              : `${idx + 1}.`;
            lines.push(`${prefix} ${i.text.trim()}`);
          });
        break;
      }
      case 'awards': {
        const a = s.data as AwardsData;
        a.rows
          .filter((r) => r.value.trim())
          .forEach((r) => lines.push(`- ${r.label}: ${r.value.trim()}`));
        break;
      }
      case 'two-column': {
        const tc = s.data as TwoColumnData;
        const left = tc.leftItems.filter((x) => x.trim());
        const right = tc.rightItems.filter((x) => x.trim());
        if (left.length) {
          lines.push(`${tc.leftLabel}: ${left.join(', ')}`);
        }
        if (right.length) {
          lines.push(`${tc.rightLabel}: ${right.join(', ')}`);
        }
        break;
      }
    }
  }

  lines.push('\n----------------------------------------');
  lines.push(
    board.showServiceUrlInExport
      ? 'THANK YOU FOR 365 DAYS · look-back-psi.vercel.app'
      : 'THANK YOU FOR 365 DAYS · LOOK BACK'
  );
  return lines.join('\n');
}
