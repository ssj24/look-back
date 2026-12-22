import { useEffect, useMemo, useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { AddSectionDialog } from './components/AddSectionDialog';
import { ExportShareDialog } from './components/ExportShareDialog';
import { Header } from './components/Header';
import { HolidayBackdrop } from './components/HolidayBackdrop';
import { ReceiptPaper } from './components/ReceiptPaper';
import { SharedView } from './components/SharedView';
import { SortableSectionCard } from './components/SortableSectionCard';
import { UndoToast } from './components/UndoToast';
import { useReceiptStore } from './store/useReceiptStore';
import type { ReceiptBoard } from './types/receipt';
import { decodeShareHash } from './utils/share';
import {
  getResolvedColorScheme,
  subscribeColorScheme,
  toggleColorScheme,
  type ResolvedColorScheme,
} from './utils/theme';

export function App() {
  const [colorScheme, setColorScheme] = useState<ResolvedColorScheme>(() =>
    getResolvedColorScheme()
  );
  const [sharedBoard, setSharedBoard] = useState<ReceiptBoard | null>(() =>
    decodeShareHash(window.location.hash)
  );
  const [addOpen, setAddOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const {
    year,
    nextYear,
    nickname,
    orderNo,
    sections,
    hideEmptyInExport,
    lastDeleted,
    setNickname,
    setHideEmptyInExport,
    updateSectionData,
    updateSectionTitle,
    toggleSectionSpan,
    reorderSections,
    moveSection,
    deleteSection,
    undoDelete,
    dismissUndo,
    addPresetSection,
    addCustomSection,
    loadSample,
    resetBoard,
  } = useReceiptStore();

  useEffect(() => subscribeColorScheme(setColorScheme), []);

  useEffect(() => {
    const onHashChange = () => {
      setSharedBoard(decodeShareHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const existingPresetIds = useMemo(
    () =>
      new Set(
        sections.map((s) => s.presetId).filter((id): id is string => Boolean(id))
      ),
    [sections]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderSections(String(active.id), String(over.id));
    }
  };

  const handleToggleColorScheme = () => {
    setColorScheme(toggleColorScheme());
  };

  const handleCreateOwnFromShared = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setSharedBoard(null);
  };

  if (sharedBoard) {
    return (
      <SharedView
        board={sharedBoard}
        colorScheme={colorScheme}
        onToggleColorScheme={handleToggleColorScheme}
        onCreateOwn={handleCreateOwnFromShared}
      />
    );
  }

  const currentBoard: ReceiptBoard = {
    year,
    nextYear,
    nickname,
    orderNo,
    sections,
    hideEmptyInExport,
  };

  return (
    <div className="min-h-dvh flex flex-col relative cozy-holiday-bg">
      <HolidayBackdrop />
      <Header
        colorScheme={colorScheme}
        onToggleColorScheme={handleToggleColorScheme}
        onLoadSample={loadSample}
        onReset={() => {
          if (
            window.confirm('작성한 내용을 모두 초기화하고 기본 영수증으로 되돌릴까요?')
          ) {
            resetBoard();
          }
        }}
        onOpenExport={() => setExportOpen(true)}
      />

      <main className="relative z-10 flex-1 max-w-[500px] w-full mx-auto px-3 sm:px-4 pt-10 sm:pt-12 pb-20">
        {/* Helpful subtle guide strip */}
        <p className="hidden text-center text-xs text-[var(--ink-secondary)] mb-4">
          드래그 또는 화살표로 순서를 바꾸고, 필요 없는 섹션은 삭제할 수 있어요 · 모든 내용은 브라우저에 자동 저장됩니다
        </p>

        <ReceiptPaper
          year={year}
          nextYear={nextYear}
          nickname={nickname}
          orderNo={orderNo}
          sectionCount={sections.length}
          editableHeader
          translucent
          onNicknameChange={setNickname}
        >
          {sections.length === 0 ? (
            <div className="py-12 text-center space-y-3 border border-dashed border-[var(--border-dash)] rounded-lg">
              <p className="font-receipt text-xs text-[var(--ink-secondary)]">
                영수증이 비어 있습니다. 아래 버튼으로 섹션을 추가해보세요!
              </p>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />첫 섹션 추가하기
              </button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sections.map((s) => s.id)}
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-2 gap-3">
                  {sections.map((section, idx) => (
                    <SortableSectionCard
                      key={section.id}
                      section={section}
                      index={idx}
                      total={sections.length}
                      onUpdateData={(data) =>
                        updateSectionData(section.id, data)
                      }
                      onUpdateTitle={(title) =>
                        updateSectionTitle(section.id, title)
                      }
                      onToggleSpan={() => toggleSectionSpan(section.id)}
                      onMove={(dir) => moveSection(section.id, dir)}
                      onDelete={() => deleteSection(section.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          {/* Add Section Button inside Receipt */}
          <div className="mt-4 pt-3 border-t border-dashed border-[var(--border-dash)]">
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="w-full py-2.5 rounded-lg border border-dashed border-[var(--border-dash)] hover:border-[var(--ink-primary)] bg-[var(--bg-inset)]/60 font-receipt text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              섹션 추가 (회고 · 계획 질문 17종 / 직접 만들기)
            </button>
          </div>
        </ReceiptPaper>
      </main>

      <AddSectionDialog
        open={addOpen}
        existingPresetIds={existingPresetIds}
        onClose={() => setAddOpen(false)}
        onAddPreset={(presetId) => {
          addPresetSection(presetId);
        }}
        onAddCustom={addCustomSection}
      />

      <ExportShareDialog
        open={exportOpen}
        board={currentBoard}
        onHideEmptyChange={setHideEmptyInExport}
        onClose={() => setExportOpen(false)}
      />

      <UndoToast
        title={lastDeleted?.section.title ?? null}
        onUndo={undoDelete}
        onDismiss={dismissUndo}
      />
    </div>
  );
}

export default App;
