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
import { AlertTriangle, Plus, X } from 'lucide-react';
import { AddSectionDialog } from './components/AddSectionDialog';
import { ExportShareDialog } from './components/ExportShareDialog';
import { Header } from './components/Header';
import { HolidayBackdrop } from './components/HolidayBackdrop';
import { ReceiptPaper } from './components/ReceiptPaper';
import { SharedView } from './components/SharedView';
import { SortableSectionCard } from './components/SortableSectionCard';
import { UndoToast } from './components/UndoToast';
import {
  RECEIPT_STORAGE_KEY,
  useReceiptStore,
} from './store/useReceiptStore';
import type { ReceiptBoard } from './types/receipt';
import { decodeShareHash, hasBoardUserContent } from './utils/share';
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
  const [shareState, setShareState] = useState(() =>
    decodeShareHash(window.location.hash)
  );
  const [addOpen, setAddOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [savedPulse, setSavedPulse] = useState(false);

  const {
    year,
    nextYear,
    nickname,
    orderNo,
    createdDate,
    sections,
    hideEmptyInExport,
    showServiceUrlInExport,
    showStampInExport,
    undoStack,
    lastSavedAt,
    setNickname,
    setHideEmptyInExport,
    setShowServiceUrlInExport,
    setShowStampInExport,
    updateSectionData,
    updateSectionTitle,
    toggleSectionSpan,
    toggleSectionHidden,
    reorderSections,
    moveSection,
    deleteSection,
    undoLast,
    dismissUndo,
    addPresetSection,
    addCustomSection,
    loadSample,
    importBoard,
    resetBoard,
  } = useReceiptStore();

  useEffect(() => subscribeColorScheme(setColorScheme), []);

  // Sync changes across multiple open tabs (#4)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === RECEIPT_STORAGE_KEY) {
        void useReceiptStore.persist.rehydrate();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Subtle saved indicator pulse
  useEffect(() => {
    setSavedPulse(true);
    const t = window.setTimeout(() => setSavedPulse(false), 1200);
    return () => window.clearTimeout(t);
  }, [lastSavedAt]);

  useEffect(() => {
    const onHashChange = () => {
      setShareState(decodeShareHash(window.location.hash));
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

  const handleClearHash = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setShareState({ status: 'none' });
  };

  if (shareState.status === 'ok') {
    return (
      <SharedView
        board={shareState.board}
        colorScheme={colorScheme}
        onToggleColorScheme={handleToggleColorScheme}
        onCreateOwn={handleClearHash}
      />
    );
  }

  const currentBoard: ReceiptBoard = {
    year,
    nextYear,
    nickname,
    orderNo,
    createdDate,
    sections,
    hideEmptyInExport,
    showServiceUrlInExport,
    showStampInExport,
  };

  const handleLoadSample = () => {
    if (hasBoardUserContent(currentBoard)) {
      const ok = window.confirm(
        '현재 작성 중인 내용이 예시 데이터로 바뀝니다. 계속할까요? (실행 취소로 되돌릴 수 있어요)'
      );
      if (!ok) return;
    }
    loadSample();
  };

  const latestUndo =
    undoStack.length > 0 ? undoStack[undoStack.length - 1] : null;

  return (
    <div className="min-h-dvh flex flex-col relative cozy-holiday-bg">
      <HolidayBackdrop />
      <Header
        colorScheme={colorScheme}
        savedPulse={savedPulse}
        onToggleColorScheme={handleToggleColorScheme}
        onLoadSample={handleLoadSample}
        onReset={() => {
          if (
            window.confirm(
              '작성한 내용을 모두 초기화하고 기본 영수증으로 되돌릴까요?'
            )
          ) {
            resetBoard();
          }
        }}
        onOpenExport={() => setExportOpen(true)}
      />

      {/* Corrupted/truncated share link notice (#6) */}
      {shareState.status === 'invalid' && (
        <div
          role="alert"
          className="relative z-20 max-w-[500px] w-[calc(100%-1.5rem)] mx-auto mt-4 px-3.5 py-2.5 rounded-lg bg-black/75 text-[#fcf8ef] border border-amber-400/40 backdrop-blur-md flex items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              공유 링크가 일부 손상되어 불러올 수 없어요. 링크 전체가 복사되었는지 확인해주세요.
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearHash}
            aria-label="안내 닫기"
            className="min-w-7 min-h-7 inline-flex items-center justify-center rounded hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <main className="relative z-10 flex-1 max-w-[500px] w-full mx-auto px-3 sm:px-4 pt-8 sm:pt-10 pb-20">
        <ReceiptPaper
          year={year}
          nextYear={nextYear}
          nickname={nickname}
          orderNo={orderNo}
          createdDate={createdDate}
          sectionCount={sections.length}
          editableHeader
          translucent
          showServiceUrl={showServiceUrlInExport}
          showStamp={showStampInExport}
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
                      onToggleHidden={() => toggleSectionHidden(section.id)}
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
              className="w-full min-h-10 py-2.5 rounded-lg border border-dashed border-[var(--border-dash)] hover:border-[var(--ink-primary)] bg-[var(--bg-inset)]/60 font-receipt text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              섹션 추가 (회고 · 계획 질문 18종 / 직접 만들기)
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
        onShowUrlChange={setShowServiceUrlInExport}
        onShowStampChange={setShowStampInExport}
        onImportBoard={importBoard}
        onClose={() => setExportOpen(false)}
      />

      <UndoToast
        label={latestUndo?.label ?? null}
        count={undoStack.length}
        onUndo={undoLast}
        onDismiss={dismissUndo}
      />
    </div>
  );
}

export default App;
