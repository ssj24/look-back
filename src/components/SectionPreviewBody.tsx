import type {
  AwardsData,
  BalanceData,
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

    case 'balance': {
      const data = section.data as BalanceData;
      const items = data.items;
      const count = items.length;
      if (count < 3) {
        return <span className="text-xs text-[var(--ink-muted)]">—</span>;
      }

      const cx = 80;
      const cy = 74;
      const maxR = 46;
      const pointAt = (index: number, ratio: number) => {
        const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
        return {
          x: cx + Math.cos(angle) * maxR * ratio,
          y: cy + Math.sin(angle) * maxR * ratio,
        };
      };

      const polygonPoints = (ratio: number) =>
        items
          .map((_, i) => {
            const p = pointAt(i, ratio);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');

      const dataPoints = items
        .map((it, i) => {
          const p = pointAt(i, Math.max(0.15, it.score / 5));
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');

      return (
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 160 148"
            className="w-36 h-32 shrink-0"
            aria-label={`${section.title} 레이더 차트`}
          >
            {/* Concentric guide rings */}
            {[0.2, 0.4, 0.6, 0.8, 1].map((lvl) => (
              <polygon
                key={lvl}
                points={polygonPoints(lvl)}
                fill="none"
                stroke="var(--border-dash)"
                strokeWidth="0.8"
                strokeDasharray={lvl === 1 ? undefined : '2 2'}
              />
            ))}
            {/* Radial axes */}
            {items.map((_, i) => {
              const p = pointAt(i, 1);
              return (
                <line
                  key={i}
                  x1={cx}
                  y1={cy}
                  x2={p.x}
                  y2={p.y}
                  stroke="var(--border-dash)"
                  strokeWidth="0.7"
                />
              );
            })}
            {/* Data polygon */}
            <polygon
              points={dataPoints}
              fill="var(--accent)"
              fillOpacity="0.22"
              stroke="var(--accent)"
              strokeWidth="1.8"
            />
            {/* Vertex dots & labels */}
            {items.map((it, i) => {
              const dp = pointAt(i, Math.max(0.15, it.score / 5));
              const lp = pointAt(i, 1.3);
              return (
                <g key={i}>
                  <circle cx={dp.x} cy={dp.y} r="2.6" fill="var(--accent)" />
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="var(--ink-secondary)"
                    fontSize="8.5"
                    fontWeight="600"
                  >
                    {it.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex-1 min-w-0 space-y-1 text-xs">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2"
              >
                <span className="truncate text-[var(--ink-secondary)]">
                  {it.label}
                </span>
                <span className="font-receipt font-bold tabular-nums shrink-0">
                  {it.score}/5
                </span>
              </div>
            ))}
          </div>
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
