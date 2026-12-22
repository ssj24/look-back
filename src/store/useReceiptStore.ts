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

interface DeletedSnapshot {
  section: SectionItem;
  index: number;
}

interface ReceiptStore extends ReceiptBoard {
  lastDeleted: DeletedSnapshot | null;
  setNickname: (nickname: string) => void;
  setYears: (year: number, nextYear: number) => void;
  setHideEmptyInExport: (hide: boolean) => void;
  updateSectionData: (id: string, data: SectionData) => void;
  updateSectionTitle: (id: string, title: string) => void;
  toggleSectionSpan: (id: string) => void;
  reorderSections: (activeId: string, overId: string) => void;
  moveSection: (id: string, direction: 'up' | 'down') => void;
  deleteSection: (id: string) => void;
  undoDelete: () => void;
  dismissUndo: () => void;
  addPresetSection: (presetId: string) => void;
  addCustomSection: (
    title: string,
    type: SectionType,
    category: SectionCategory
  ) => void;
  loadSample: () => void;
  resetBoard: () => void;
}

function generateOrderNo(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `2026-${num}`;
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
      return { score: 80, maxScore: 100, note: '' };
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
      sections: createDefaultSections(),
      hideEmptyInExport: true,
      lastDeleted: null,

      setNickname: (nickname) => set({ nickname }),
      setYears: (year, nextYear) => set({ year, nextYear }),
      setHideEmptyInExport: (hideEmptyInExport) => set({ hideEmptyInExport }),

      updateSectionData: (id, data) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, data } : s
          ),
        })),

      updateSectionTitle: (id, title) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, title } : s
          ),
        })),

      toggleSectionSpan: (id) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, colSpan: s.colSpan === 2 ? 1 : 2 } : s
          ),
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
          return { sections: next };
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
          return { sections: next };
        }),

      deleteSection: (id) =>
        set((state) => {
          const idx = state.sections.findIndex((s) => s.id === id);
          if (idx === -1) return state;
          const target = state.sections[idx];
          return {
            sections: state.sections.filter((s) => s.id !== id),
            lastDeleted: { section: target, index: idx },
          };
        }),

      undoDelete: () =>
        set((state) => {
          if (!state.lastDeleted) return state;
          const next = [...state.sections];
          const insertAt = Math.min(state.lastDeleted.index, next.length);
          next.splice(insertAt, 0, state.lastDeleted.section);
          return { sections: next, lastDeleted: null };
        }),

      dismissUndo: () => set({ lastDeleted: null }),

      addPresetSection: (presetId) =>
        set((state) => {
          const preset = SECTION_PRESETS.find((p) => p.presetId === presetId);
          if (!preset) return state;
          return {
            sections: [...state.sections, createSectionFromPreset(preset)],
          };
        }),

      addCustomSection: (title, type, category) =>
        set((state) => {
          const nextItem: SectionItem = {
            id: `custom-${Date.now().toString(36)}`,
            category,
            type,
            code: category === 'retrospect' ? '2026-★' : category === 'plan' ? '2027-★' : 'CUSTOM',
            title: title.trim() || '자유 섹션',
            colSpan: type === 'tags' || type === 'rating' ? 1 : 2,
            data: createEmptyDataForType(type),
          };
          return { sections: [...state.sections, nextItem] };
        }),

      loadSample: () =>
        set({
          nickname: 'SUJEE',
          sections: createSampleSections(),
          lastDeleted: null,
        }),

      resetBoard: () =>
        set({
          nickname: '',
          orderNo: generateOrderNo(),
          sections: createDefaultSections(),
          lastDeleted: null,
        }),
    }),
    {
      name: 'lookback-receipt-v1',
      partialize: (state) => ({
        year: state.year,
        nextYear: state.nextYear,
        nickname: state.nickname,
        orderNo: state.orderNo,
        sections: state.sections,
        hideEmptyInExport: state.hideEmptyInExport,
      }),
    }
  )
);
