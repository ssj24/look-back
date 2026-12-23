import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  createDefaultSections,
  createSampleSections,
  createSectionFromPreset,
  SECTION_PRESETS,
} from '../data/presets';
import type {
  ReceiptBoard,
  SectionCategory,
  SectionData,
  SectionItem,
  SectionType,
} from '../types/receipt';
import { formatDateYMD, sanitizeBoard } from '../utils/share';

export const RECEIPT_STORAGE_KEY = 'lookback-receipt-v3';

export type UndoEntry =
  | {
      kind: 'delete-section';
      label: string;
      section: SectionItem;
      index: number;
    }
  | {
      kind: 'replace-board';
      label: string;
      previous: ReceiptBoard;
    };

interface ReceiptStore extends ReceiptBoard {
  undoStack: UndoEntry[];
  lastSavedAt: number;
  setNickname: (nickname: string) => void;
  setHideEmptyInExport: (hide: boolean) => void;
  setShowServiceUrlInExport: (show: boolean) => void;
  setShowStampInExport: (show: boolean) => void;
  updateSectionData: (id: string, data: SectionData) => void;
  updateSectionTitle: (id: string, title: string) => void;
  toggleSectionSpan: (id: string) => void;
  toggleSectionHidden: (id: string) => void;
  reorderSections: (activeId: string, overId: string) => void;
  moveSection: (id: string, direction: 'up' | 'down') => void;
  deleteSection: (id: string) => void;
  undoLast: () => void;
  dismissUndo: () => void;
  addPresetSection: (presetId: string) => void;
  addCustomSection: (
    title: string,
    type: SectionType,
    category: SectionCategory
  ) => void;
  loadSample: () => void;
  importBoard: (board: ReceiptBoard) => void;
  resetBoard: () => void;
}

function generateOrderNo(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `2026-${num}`;
}

function snapshotBoard(state: ReceiptBoard): ReceiptBoard {
  return {
    year: state.year,
    nextYear: state.nextYear,
    nickname: state.nickname,
    orderNo: state.orderNo,
    createdDate: state.createdDate,
    sections: state.sections,
    hideEmptyInExport: state.hideEmptyInExport,
    showServiceUrlInExport: state.showServiceUrlInExport,
    showStampInExport: state.showStampInExport,
  };
}

function createEmptyDataForType(type: SectionType): SectionData {
  switch (type) {
    case 'short-text':
      return { text: '' };
    case 'long-text':
      return { text: '' };
    case 'list':
      return {
        checkable: true,
        items: [
          { id: `c-${Date.now()}-1`, text: '', checked: false },
          { id: `c-${Date.now()}-2`, text: '', checked: false },
        ],
      };
    case 'tags':
      return { tags: [] };
    case 'rating':
      return { score: 80, maxScore: 100, note: '', touched: false };
    case 'balance':
      return {
        touched: false,
        items: [
          { label: '일·학업', score: 3 },
          { label: '건강', score: 3 },
          { label: '재정', score: 3 },
          { label: '관계', score: 3 },
          { label: '취미·여가', score: 3 },
          { label: '마음·휴식', score: 3 },
        ],
      };
    case 'awards':
      return {
        rows: [
          { label: '항목 1', value: '' },
          { label: '항목 2', value: '' },
        ],
      };
    case 'two-column':
      return {
        leftLabel: 'LEFT',
        rightLabel: 'RIGHT',
        leftItems: ['', ''],
        rightItems: ['', ''],
      };
  }
}

export const useReceiptStore = create<ReceiptStore>()(
  persist(
    (set) => ({
      year: 2026,
      nextYear: 2027,
      nickname: '',
      orderNo: generateOrderNo(),
      createdDate: formatDateYMD(),
      sections: createDefaultSections(),
      hideEmptyInExport: true,
      showServiceUrlInExport: true,
      showStampInExport: true,
      undoStack: [],
      lastSavedAt: Date.now(),

      setNickname: (nickname) => set({ nickname, lastSavedAt: Date.now() }),
      setHideEmptyInExport: (hideEmptyInExport) =>
        set({ hideEmptyInExport, lastSavedAt: Date.now() }),
      setShowServiceUrlInExport: (showServiceUrlInExport) =>
        set({ showServiceUrlInExport, lastSavedAt: Date.now() }),
      setShowStampInExport: (showStampInExport) =>
        set({ showStampInExport, lastSavedAt: Date.now() }),

      updateSectionData: (id, data) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, data } : s
          ),
          lastSavedAt: Date.now(),
        })),

      updateSectionTitle: (id, title) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, title } : s
          ),
          lastSavedAt: Date.now(),
        })),

      toggleSectionSpan: (id) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, colSpan: s.colSpan === 2 ? 1 : 2 } : s
          ),
          lastSavedAt: Date.now(),
        })),

      toggleSectionHidden: (id) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, hiddenInExport: !s.hiddenInExport } : s
          ),
          lastSavedAt: Date.now(),
        })),

      reorderSections: (activeId, overId) =>
        set((state) => {
          if (activeId === overId) return state;
          const oldIndex = state.sections.findIndex((s) => s.id === activeId);
          const newIndex = state.sections.findIndex((s) => s.id === overId);
          if (oldIndex === -1 || newIndex === -1) return state;
          const next = [...state.sections];
          const [moved] = next.splice(oldIndex, 1);
          next.splice(newIndex, 0, moved);
          return { sections: next, lastSavedAt: Date.now() };
        }),

      moveSection: (id, direction) =>
        set((state) => {
          const idx = state.sections.findIndex((s) => s.id === id);
          if (idx === -1) return state;
          const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= state.sections.length) return state;
          const next = [...state.sections];
          const [moved] = next.splice(idx, 1);
          next.splice(targetIdx, 0, moved);
          return { sections: next, lastSavedAt: Date.now() };
        }),

      deleteSection: (id) =>
        set((state) => {
          const idx = state.sections.findIndex((s) => s.id === id);
          if (idx === -1) return state;
          const target = state.sections[idx];
          const nextStack: UndoEntry[] = [
            ...state.undoStack.slice(-9),
            {
              kind: 'delete-section',
              label: `“${target.title}” 삭제됨`,
              section: target,
              index: idx,
            },
          ];
          return {
            sections: state.sections.filter((s) => s.id !== id),
            undoStack: nextStack,
            lastSavedAt: Date.now(),
          };
        }),

      undoLast: () =>
        set((state) => {
          if (state.undoStack.length === 0) return state;
          const top = state.undoStack[state.undoStack.length - 1];
          const rest = state.undoStack.slice(0, -1);

          if (top.kind === 'delete-section') {
            const next = [...state.sections];
            const insertAt = Math.min(top.index, next.length);
            next.splice(insertAt, 0, top.section);
            return {
              sections: next,
              undoStack: rest,
              lastSavedAt: Date.now(),
            };
          }

          return {
            ...top.previous,
            undoStack: rest,
            lastSavedAt: Date.now(),
          };
        }),

      dismissUndo: () => set({ undoStack: [] }),

      addPresetSection: (presetId) =>
        set((state) => {
          const preset = SECTION_PRESETS.find((p) => p.presetId === presetId);
          if (!preset) return state;
          return {
            sections: [...state.sections, createSectionFromPreset(preset)],
            lastSavedAt: Date.now(),
          };
        }),

      addCustomSection: (title, type, category) =>
        set((state) => {
          const nextItem: SectionItem = {
            id: `custom-${Date.now().toString(36)}`,
            category,
            type,
            code:
              category === 'retrospect'
                ? '2026-★'
                : category === 'plan'
                  ? '2027-★'
                  : 'CUSTOM',
            title: title.trim() || '자유 섹션',
            colSpan: type === 'tags' || type === 'rating' ? 1 : 2,
            hiddenInExport: false,
            data: createEmptyDataForType(type),
          };
          return {
            sections: [...state.sections, nextItem],
            lastSavedAt: Date.now(),
          };
        }),

      loadSample: () =>
        set((state) => ({
          nickname: 'SUJEE',
          createdDate: formatDateYMD(),
          sections: createSampleSections(),
          undoStack: [
            ...state.undoStack.slice(-9),
            {
              kind: 'replace-board',
              label: '예시 데이터로 변경됨',
              previous: snapshotBoard(state),
            },
          ],
          lastSavedAt: Date.now(),
        })),

      importBoard: (board) =>
        set((state) => ({
          ...board,
          undoStack: [
            ...state.undoStack.slice(-9),
            {
              kind: 'replace-board',
              label: '백업 파일 불러옴',
              previous: snapshotBoard(state),
            },
          ],
          lastSavedAt: Date.now(),
        })),

      resetBoard: () =>
        set((state) => ({
          nickname: '',
          orderNo: generateOrderNo(),
          createdDate: formatDateYMD(),
          sections: createDefaultSections(),
          undoStack: [
            ...state.undoStack.slice(-9),
            {
              kind: 'replace-board',
              label: '영수증이 초기화됨',
              previous: snapshotBoard(state),
            },
          ],
          lastSavedAt: Date.now(),
        })),
    }),
    {
      name: RECEIPT_STORAGE_KEY,
      version: 3,
      migrate: (persistedState: unknown) => {
        const clean = sanitizeBoard(persistedState);
        if (clean) return clean;
        return {
          year: 2026,
          nextYear: 2027,
          nickname: '',
          orderNo: generateOrderNo(),
          createdDate: formatDateYMD(),
          sections: createDefaultSections(),
          hideEmptyInExport: true,
          showServiceUrlInExport: true,
          showStampInExport: true,
        };
      },
      merge: (persistedState, currentState) => {
        const clean = sanitizeBoard(persistedState);
        if (!clean) return currentState;
        return {
          ...currentState,
          ...clean,
        };
      },
      partialize: (state) => ({
        year: state.year,
        nextYear: state.nextYear,
        nickname: state.nickname,
        orderNo: state.orderNo,
        createdDate: state.createdDate,
        sections: state.sections,
        hideEmptyInExport: state.hideEmptyInExport,
        showServiceUrlInExport: state.showServiceUrlInExport,
        showStampInExport: state.showStampInExport,
      }),
    }
  )
);
