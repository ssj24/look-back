import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type {
  AwardsData,
  BalanceData,
  ListData,
  LongTextData,
  RatingData,
  SectionData,
  SectionItem,
  ShortTextData,
  TagsData,
  TwoColumnData,
} from '../types/receipt';

interface SectionEditorBodyProps {
  section: SectionItem;
  onChange: (data: SectionData) => void;
}

export function SectionEditorBody({
  section,
  onChange,
}: SectionEditorBodyProps) {
  const [tagDraft, setTagDraft] = useState('');

  switch (section.type) {
    case 'short-text': {
      const data = section.data as ShortTextData;
      return (
        <input
          type="text"
          value={data.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder={section.subtitle || '한 줄로 적어보세요'}
          aria-label={section.title}
          className="w-full bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-3 py-2 text-base sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
        />
      );
    }

    case 'long-text': {
      const data = section.data as LongTextData;
      return (
        <textarea
          rows={3}
          value={data.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder={section.subtitle || '자유롭게 기록해보세요'}
          aria-label={section.title}
          className="w-full bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-3 py-2 text-base sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)] resize-y"
        />
      );
    }

    case 'tags': {
      const data = section.data as TagsData;
      const addTag = () => {
        const clean = tagDraft.trim().replace(/^#/, '');
        if (!clean || data.tags.includes(clean)) {
          setTagDraft('');
          return;
        }
        onChange({ tags: [...data.tags, clean] });
        setTagDraft('');
      };

      return (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {data.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-inset)] border border-[var(--border-solid)] font-receipt text-xs"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() =>
                    onChange({ tags: data.tags.filter((t) => t !== tag) })
                  }
                  className="min-w-5 min-h-5 inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  aria-label={`${tag} 태그 삭제`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="키워드 입력 후 Enter"
              aria-label={`${section.title} 입력`}
              className="flex-1 min-w-0 bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-1.5 text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
            />
            <button
              type="button"
              onClick={addTag}
              className="px-3 py-1.5 rounded-md bg-[var(--bg-inset)] border border-[var(--border-solid)] text-xs font-medium hover:border-[var(--ink-primary)] cursor-pointer shrink-0"
            >
              추가
            </button>
          </div>
        </div>
      );
    }

    case 'rating': {
      const data = section.data as RatingData;
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between font-receipt">
            <span className="text-xs text-[var(--ink-secondary)]">
              {data.touched ? 'SCORE' : '미입력'}
            </span>
            <span
              className={`text-lg font-bold tabular-nums ${
                data.touched ? '' : 'text-[var(--ink-muted)]'
              }`}
            >
              {data.score}{' '}
              <span className="text-xs font-normal text-[var(--ink-muted)]">
                / {data.maxScore}
              </span>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={data.maxScore}
            value={data.score}
            onChange={(e) =>
              onChange({
                ...data,
                score: Number(e.target.value),
                touched: true,
              })
            }
            aria-label={`${section.title} 점수`}
            className="w-full cursor-pointer"
          />
          <input
            type="text"
            value={data.note}
            onChange={(e) =>
              onChange({
                ...data,
                note: e.target.value,
                touched: data.touched || e.target.value.trim().length > 0,
              })
            }
            placeholder="이 점수를 준 이유 한 줄 (선택)"
            aria-label={`${section.title} 메모`}
            className="w-full bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-1.5 text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
          />
        </div>
      );
    }

    case 'balance': {
      const data = section.data as BalanceData;
      return (
        <div className="space-y-2">
          {!data.touched && (
            <p className="font-receipt text-[11px] text-[var(--ink-muted)]">
              각 영역 점수를 눌러 선택하면 저장 이미지에 레이더 차트로 표시돼요
            </p>
          )}
          <div className="space-y-1.5">
            {data.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    onChange({
                      touched: true,
                      items: data.items.map((it, i) =>
                        i === idx ? { ...it, label: e.target.value } : it
                      ),
                    })
                  }
                  aria-label={`${section.title} 영역명 ${idx + 1}`}
                  className="w-20 sm:w-24 shrink-0 bg-transparent border-b border-dashed border-[var(--border-dash)] py-1 text-base sm:text-xs text-[var(--ink-secondary)] focus:outline-none focus:border-[var(--ink-primary)]"
                />
                <div
                  className="flex items-center gap-1 flex-1"
                  role="group"
                  aria-label={`${item.label} 점수 (1~5점)`}
                >
                  {[1, 2, 3, 4, 5].map((n) => {
                    const active = data.touched && n <= item.score;
                    return (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={data.touched && item.score === n}
                        onClick={() =>
                          onChange({
                            touched: true,
                            items: data.items.map((it, i) =>
                              i === idx ? { ...it, score: n } : it
                            ),
                          })
                        }
                        className={`flex-1 min-h-8 rounded text-xs font-receipt font-semibold border transition cursor-pointer ${
                          active
                            ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] border-transparent'
                            : 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] border-[var(--border-solid)] hover:border-[var(--ink-primary)]'
                        }`}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
                {data.items.length > 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        touched: true,
                        items: data.items.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label={`${item.label} 영역 삭제`}
                    className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {data.items.length < 8 && (
            <button
              type="button"
              onClick={() =>
                onChange({
                  touched: true,
                  items: [
                    ...data.items,
                    { label: `영역 ${data.items.length + 1}`, score: 3 },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-receipt text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] pt-0.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 영역 추가
            </button>
          )}
        </div>
      );
    }

    case 'list': {
      const data = section.data as ListData;
      return (
        <div className="space-y-1.5">
          {data.items.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2">
              {data.checkable ? (
                <input
                  type="checkbox"
                  checked={Boolean(item.checked)}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      items: data.items.map((it) =>
                        it.id === item.id
                          ? { ...it, checked: e.target.checked }
                          : it
                      ),
                    })
                  }
                  aria-label={`${section.title} 항목 ${idx + 1} 완료 표시`}
                  className="w-4 h-4 shrink-0 cursor-pointer"
                />
              ) : (
                <span className="font-receipt text-xs text-[var(--ink-muted)] w-5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              )}
              <input
                type="text"
                value={item.text}
                onChange={(e) =>
                  onChange({
                    ...data,
                    items: data.items.map((it) =>
                      it.id === item.id ? { ...it, text: e.target.value } : it
                    ),
                  })
                }
                placeholder={`항목 ${idx + 1}`}
                aria-label={`${section.title} 항목 ${idx + 1}`}
                className="flex-1 min-w-0 bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-1.5 text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
              />
              {data.items.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      items: data.items.filter((it) => it.id !== item.id),
                    })
                  }
                  aria-label={`${section.title} 항목 ${idx + 1} 삭제`}
                  className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                items: [
                  ...data.items,
                  {
                    id: `item-${Date.now().toString(36)}`,
                    text: '',
                    checked: false,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-receipt text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] pt-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> 항목 추가
          </button>
        </div>
      );
    }

    case 'awards': {
      const data = section.data as AwardsData;
      return (
        <div className="space-y-1.5">
          {data.rows.map((row, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={row.label}
                onChange={(e) =>
                  onChange({
                    rows: data.rows.map((r, i) =>
                      i === idx ? { ...r, label: e.target.value } : r
                    ),
                  })
                }
                aria-label={`${section.title} 항목명 ${idx + 1}`}
                className="w-24 sm:w-28 shrink-0 bg-transparent border-b border-dashed border-[var(--border-dash)] py-1 font-receipt text-base sm:text-xs text-[var(--ink-secondary)] focus:outline-none focus:border-[var(--ink-primary)]"
              />
              <input
                type="text"
                value={row.value}
                onChange={(e) =>
                  onChange({
                    rows: data.rows.map((r, i) =>
                      i === idx ? { ...r, value: e.target.value } : r
                    ),
                  })
                }
                placeholder="내용 입력"
                aria-label={`${section.title} ${row.label} 내용`}
                className="flex-1 min-w-0 bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-1.5 text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
              />
              {data.rows.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      rows: data.rows.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label={`${row.label} 행 삭제`}
                  className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                rows: [
                  ...data.rows,
                  { label: `항목 ${data.rows.length + 1}`, value: '' },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-receipt text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] pt-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> 행 추가
          </button>
        </div>
      );
    }

    case 'two-column': {
      const data = section.data as TwoColumnData;
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Left column */}
          <div className="space-y-1.5">
            <input
              type="text"
              value={data.leftLabel}
              onChange={(e) => onChange({ ...data, leftLabel: e.target.value })}
              aria-label={`${section.title} 왼쪽 제목`}
              className="w-full font-receipt text-base sm:text-xs font-bold text-[var(--accent)] bg-transparent border-b border-dashed border-[var(--border-dash)] pb-1 focus:outline-none"
            />
            {data.leftItems.map((val, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <input
                  type="text"
                  value={val}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      leftItems: data.leftItems.map((v, i) =>
                        i === idx ? e.target.value : v
                      ),
                    })
                  }
                  placeholder={`+ 항목 ${idx + 1}`}
                  aria-label={`${data.leftLabel} 항목 ${idx + 1}`}
                  className="flex-1 min-w-0 bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-1.5 text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
                />
                {data.leftItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        leftItems: data.leftItems.filter((_, i) => i !== idx),
                      })
                    }
                    className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
                    aria-label={`${data.leftLabel} 항목 ${idx + 1} 삭제`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({ ...data, leftItems: [...data.leftItems, ''] })
              }
              className="inline-flex items-center gap-1 text-xs font-receipt text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Plus className="w-3 h-3" /> 추가
            </button>
          </div>

          {/* Right column */}
          <div className="space-y-1.5">
            <input
              type="text"
              value={data.rightLabel}
              onChange={(e) =>
                onChange({ ...data, rightLabel: e.target.value })
              }
              aria-label={`${section.title} 오른쪽 제목`}
              className="w-full font-receipt text-base sm:text-xs font-bold text-[var(--ink-secondary)] bg-transparent border-b border-dashed border-[var(--border-dash)] pb-1 focus:outline-none"
            />
            {data.rightItems.map((val, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <input
                  type="text"
                  value={val}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      rightItems: data.rightItems.map((v, i) =>
                        i === idx ? e.target.value : v
                      ),
                    })
                  }
                  placeholder={`− 항목 ${idx + 1}`}
                  aria-label={`${data.rightLabel} 항목 ${idx + 1}`}
                  className="flex-1 min-w-0 bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-1.5 text-base sm:text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
                />
                {data.rightItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        rightItems: data.rightItems.filter((_, i) => i !== idx),
                      })
                    }
                    className="min-w-8 min-h-8 inline-flex items-center justify-center rounded text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
                    aria-label={`${data.rightLabel} 항목 ${idx + 1} 삭제`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({ ...data, rightItems: [...data.rightItems, ''] })
              }
              className="inline-flex items-center gap-1 text-xs font-receipt text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Plus className="w-3 h-3" /> 추가
            </button>
          </div>
        </div>
      );
    }
  }
}
