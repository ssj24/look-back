import LZString from 'lz-string';
import type {
  AwardsData,
  ListData,
  LongTextData,
  RatingData,
  ReceiptBoard,
  SectionItem,
  ShortTextData,
  TagsData,
  TwoColumnData,
} from '../types/receipt';

const SHARE_PREFIX = '#share=';

export function isSectionEmpty(section: SectionItem): boolean {
  switch (section.type) {
    case 'short-text':
      return !(section.data as ShortTextData).text.trim();
    case 'long-text':
      return !(section.data as LongTextData).text.trim();
    case 'list':
      return (section.data as ListData).items.every((item) => !item.text.trim());
    case 'tags':
      return (section.data as TagsData).tags.length === 0;
    case 'rating':
      return false;
    case 'awards':
      return (section.data as AwardsData).rows.every(
        (r) => !r.value.trim()
      );
    case 'two-column': {
      const d = section.data as TwoColumnData;
      return (
        d.leftItems.every((x) => !x.trim()) &&
        d.rightItems.every((x) => !x.trim())
      );
    }
  }
}

export function encodeShareUrl(board: ReceiptBoard): string {
  const payload: ReceiptBoard = {
    ...board,
    sections: board.hideEmptyInExport
      ? board.sections.filter((s) => !isSectionEmpty(s))
      : board.sections,
  };
  const compressed = LZString.compressToEncodedURIComponent(
    JSON.stringify(payload)
  );
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${SHARE_PREFIX}${compressed}`;
}

export function decodeShareHash(hash: string): ReceiptBoard | null {
  if (!hash.startsWith(SHARE_PREFIX)) return null;
  try {
    const raw = hash.slice(SHARE_PREFIX.length);
    const json = LZString.decompressFromEncodedURIComponent(raw);
    if (!json) return null;
    const parsed = JSON.parse(json) as ReceiptBoard;
    if (!parsed || !Array.isArray(parsed.sections)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function buildTextSummary(board: ReceiptBoard): string {
  const lines: string[] = [];
  lines.push(`★ ${board.year} 연말 정산 영수증 (${board.nextYear} 새해 주문서 포함) ★`);
  lines.push(
    `GUEST: ${board.nickname.trim() || 'ANONYMOUS'} · ORDER #${board.orderNo}`
  );
  lines.push('----------------------------------------');

  const sections = board.hideEmptyInExport
    ? board.sections.filter((s) => !isSectionEmpty(s))
    : board.sections;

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
      case 'list': {
        const l = s.data as ListData;
        l.items
          .filter((i) => i.text.trim())
          .forEach((i, idx) => {
            const prefix = l.checkable ? (i.checked ? '[x]' : '[ ]') : `${idx + 1}.`;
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
  lines.push('THANK YOU FOR 365 DAYS · LOOK BACK');
  return lines.join('\n');
}
