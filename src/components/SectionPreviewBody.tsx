import type {
  AwardsData,
  ListData,
  LongTextData,
  RatingData,
  SectionItem,
  ShortTextData,
  TagsData,
  TwoColumnData,
} from '../types/receipt';

interface SectionPreviewBodyProps {
  section: SectionItem;
}

export function SectionPreviewBody({ section }: SectionPreviewBodyProps) {
  switch (section.type) {
    case 'short-text': {
      const data = section.data as ShortTextData;
      return (
        <p className="text-sm font-medium leading-relaxed break-words">
          {data.text.trim() || '—'}
        </p>
      );
    }

    case 'long-text': {
      const data = section.data as LongTextData;
      return (
        <p className="text-xs leading-relaxed whitespace-pre-wrap break-words text-[var(--ink-primary)]">
          {data.text.trim() || '—'}
        </p>
      );
    }

    case 'tags': {
      const data = section.data as TagsData;
      if (!data.tags.length) {
        return <span className="text-xs text-[var(--ink-muted)]">—</span>;
      }
      return (
        <div className="flex flex-wrap gap-1.5">
          {data.tags.map((tag) => (
            <span
              key={tag}
              className="font-receipt text-xs px-2 py-0.5 rounded bg-[var(--bg-inset)] border border-[var(--border-solid)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      );
    }

    case 'rating': {
      const data = section.data as RatingData;
      const pct = Math.max(
        0,
        Math.min(100, Math.round((data.score / data.maxScore) * 100))
      );
      return (
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between font-receipt">
            <span className="text-xl font-bold tabular-nums">
              {data.score}
              <span className="text-xs font-normal text-[var(--ink-muted)]">
                {' '}
                / {data.maxScore}
              </span>
            </span>
            <span className="text-xs text-[var(--accent)] font-bold">
              {pct}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-[var(--bg-inset)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--ink-primary)] rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>
          {data.note.trim() && (
            <p className="text-xs text-[var(--ink-secondary)] pt-0.5 break-words">
              {data.note.trim()}
            </p>
          )}
        </div>
      );
    }

    case 'list': {
      const data = section.data as ListData;
      const filled = data.items.filter((i) => i.text.trim());
      if (!filled.length) {
        return <span className="text-xs text-[var(--ink-muted)]">—</span>;
      }
      return (
        <ul className="space-y-1 text-xs">
          {filled.map((item, idx) => (
            <li key={item.id} className="flex items-start gap-2 leading-relaxed">
              <span className="font-receipt text-[var(--ink-secondary)] shrink-0">
                {data.checkable
                  ? item.checked
                    ? '[x]'
                    : '[ ]'
                  : `${String(idx + 1).padStart(2, '0')}.`}
              </span>
              <span
                className={
                  data.checkable && item.checked
                    ? 'line-through text-[var(--ink-muted)]'
                    : 'break-words'
                }
              >
                {item.text.trim()}
              </span>
            </li>
          ))}
        </ul>
      );
    }

    case 'awards': {
      const data = section.data as AwardsData;
      const filled = data.rows.filter((r) => r.value.trim());
      if (!filled.length) {
        return <span className="text-xs text-[var(--ink-muted)]">—</span>;
      }
      return (
        <div className="space-y-1 text-xs">
          {filled.map((row, idx) => (
            <div
              key={idx}
              className="flex items-baseline justify-between gap-3"
            >
              <span className="font-receipt text-[var(--ink-secondary)] shrink-0">
                {row.label}
              </span>
              <span
                className="flex-1 border-b border-dotted border-[var(--border-dash)] min-w-4"
                aria-hidden="true"
              />
              <span className="font-medium text-right break-words">
                {row.value.trim()}
              </span>
            </div>
          ))}
        </div>
      );
    }

    case 'two-column': {
      const data = section.data as TwoColumnData;
      const left = data.leftItems.filter((x) => x.trim());
      const right = data.rightItems.filter((x) => x.trim());
      return (
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-receipt font-bold text-[var(--accent)] pb-1 border-b border-dashed border-[var(--border-dash)]">
              {data.leftLabel}
            </div>
            {left.length ? (
              left.map((item, i) => (
                <div key={i} className="leading-relaxed break-words">
                  + {item.trim()}
                </div>
              ))
            ) : (
              <div className="text-[var(--ink-muted)]">—</div>
            )}
          </div>
          <div className="space-y-1">
            <div className="font-receipt font-bold text-[var(--ink-secondary)] pb-1 border-b border-dashed border-[var(--border-dash)]">
              {data.rightLabel}
            </div>
            {right.length ? (
              right.map((item, i) => (
                <div key={i} className="leading-relaxed break-words">
                  − {item.trim()}
                </div>
              ))
            ) : (
              <div className="text-[var(--ink-muted)]">—</div>
            )}
          </div>
        </div>
      );
    }
  }
}
