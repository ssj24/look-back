import { useEffect, useRef, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { SECTION_PRESETS } from '../data/presets';
import type { SectionCategory, SectionType } from '../types/receipt';

interface AddSectionDialogProps {
  open: boolean;
  existingPresetIds: Set<string>;
  onClose: () => void;
  onAddPreset: (presetId: string) => void;
  onAddCustom: (
    title: string,
    type: SectionType,
    category: SectionCategory
  ) => void;
}

const CUSTOM_TYPES: { value: SectionType; label: string }[] = [
  { value: 'short-text', label: '한 줄 텍스트' },
  { value: 'long-text', label: '긴 글 / 편지' },
  { value: 'list', label: '체크리스트' },
  { value: 'tags', label: '키워드 태그' },
  { value: 'awards', label: '항목 · 값 표' },
  { value: 'two-column', label: '2단 비교' },
  { value: 'rating', label: '점수 슬라이더' },
  { value: 'balance', label: '영역별 밸런스 차트' },
];

export function AddSectionDialog({
  open,
  existingPresetIds,
  onClose,
  onAddPreset,
  onAddCustom,
}: AddSectionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<'all' | 'retrospect' | 'plan' | 'custom'>(
    'all'
  );
  const [customTitle, setCustomTitle] = useState('');
  const [customType, setCustomType] = useState<SectionType>('list');
  const [customCategory, setCustomCategory] =
    useState<SectionCategory>('custom');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for closedby="any" (pointer-position outside check)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const filteredPresets = SECTION_PRESETS.filter((p) =>
    tab === 'all' ? true : p.category === tab
  );

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddCustom(customTitle, customType, customCategory);
    setCustomTitle('');
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="add-section-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl p-0 shadow-2xl"
    >
      <div className="flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-dashed border-[var(--border-dash)]">
          <div>
            <h1
              id="add-section-title"
              className="font-receipt text-base font-bold"
            >
              + 섹션 추가하기
            </h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              원하는 질문을 골라 영수증에 담아보세요
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-md text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="shrink-0 flex items-center gap-1.5 px-5 py-3 border-b border-[var(--border-solid)] overflow-x-auto whitespace-nowrap">
          {(
            [
              ['all', '전체 질문'],
              ['retrospect', '2026 회고'],
              ['plan', '2027 계획'],
              ['custom', '직접 만들기'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs leading-none font-medium cursor-pointer transition ${
                tab === key
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                  : 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 p-5 overflow-y-auto space-y-2.5">
          {tab === 'custom' ? (
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="custom-section-title"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  섹션 제목
                </label>
                <input
                  id="custom-section-title"
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="예: 2026 최애 맛집 TOP 3"
                  className="w-full bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="custom-section-cat"
                    className="block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    구분
                  </label>
                  <select
                    id="custom-section-cat"
                    value={customCategory}
                    onChange={(e) =>
                      setCustomCategory(e.target.value as SectionCategory)
                    }
                    className="w-full bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-2 text-xs text-[var(--ink-primary)]"
                  >
                    <option value="retrospect">2026 회고</option>
                    <option value="plan">2027 계획</option>
                    <option value="custom">자유</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="custom-section-type"
                    className="block text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    입력 형식
                  </label>
                  <select
                    id="custom-section-type"
                    value={customType}
                    onChange={(e) =>
                      setCustomType(e.target.value as SectionType)
                    }
                    className="w-full bg-[var(--bg-inset)] border border-[var(--border-solid)] rounded-md px-2.5 py-2 text-xs text-[var(--ink-primary)]"
                  >
                    {CUSTOM_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:opacity-90 cursor-pointer"
              >
                영수증에 섹션 추가
              </button>
            </form>
          ) : (
            filteredPresets.map((preset) => {
              const alreadyAdded = existingPresetIds.has(preset.presetId);
              return (
                <div
                  key={preset.presetId}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg border border-dashed border-[var(--border-dash)] bg-[var(--bg-inset)]/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-receipt text-[11px] text-[var(--ink-muted)]">
                        {preset.code}
                      </span>
                      <span className="text-sm font-semibold truncate">
                        {preset.title}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5 truncate">
                      {preset.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddPreset(preset.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[var(--border-solid)] bg-[var(--bg-receipt)] hover:border-[var(--ink-primary)] shrink-0 cursor-pointer"
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>또 추가</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>추가</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </dialog>
  );
}
