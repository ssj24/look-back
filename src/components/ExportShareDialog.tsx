import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileDown,
  FileText,
  FileUp,
  Link2,
  Loader2,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  ExportRatio,
  ExportThemeMode,
  ReceiptBoard,
} from '../types/receipt';
import {
  captureNodeToBlob,
  captureNodeToPng,
  copyNodeImageToClipboard,
  downloadDataUrl,
} from '../utils/capture';
import {
  buildTextSummary,
  encodeShareUrl,
  getExportSections,
  sanitizeBoard,
} from '../utils/share';
import { ReceiptExportCanvas } from './ReceiptExportCanvas';

interface ExportShareDialogProps {
  open: boolean;
  board: ReceiptBoard;
  onHideEmptyChange: (hide: boolean) => void;
  onShowUrlChange: (show: boolean) => void;
  onShowStampChange: (show: boolean) => void;
  onImportBoard: (board: ReceiptBoard) => void;
  onClose: () => void;
}

export function ExportShareDialog({
  open,
  board,
  onHideEmptyChange,
  onShowUrlChange,
  onShowStampChange,
  onImportBoard,
  onClose,
}: ExportShareDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [ratio, setRatio] = useState<ExportRatio>('poster');
  const [exportTheme, setExportTheme] = useState<ExportThemeMode>('auto');
  const [moreOpen, setMoreOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'link' | 'text' | 'image' | null>(
    null
  );
  const [previewWidth, setPreviewWidth] = useState(450);

  // Available sections (excluding sections explicitly hidden from export)
  const candidateSections = useMemo(
    () => getExportSections(board),
    [board]
  );

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  // Initialize default summary selection when dialog opens or ratio switches
  useEffect(() => {
    if (!open) return;
    const limit = ratio === 'feed' ? 3 : 4;
    setSelectedIds(
      new Set(candidateSections.slice(0, limit).map((s) => s.id))
    );
  }, [open, ratio, candidateSections]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setGeneratedDataUrl(null);
      setStatusMsg(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Measure preview container width so narrow mobile screens scale cleanly without clipping
  useEffect(() => {
    if (!open) return;
    const el = previewContainerRef.current;
    if (!el) return;

    const update = () => {
      setPreviewWidth(Math.max(240, el.clientWidth - 24));
    };
    update();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [open]);

  // Safari fallback for closedby="any"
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
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const canvasBaseWidth = ratio === 'poster' ? 440 : 450;
  const previewScale = Math.min(1, previewWidth / canvasBaseWidth);
  const activeSelectedIds = ratio === 'poster' ? undefined : selectedIds;

  const flashCopied = (type: 'link' | 'text' | 'image', msg: string) => {
    setCopiedType(type);
    setStatusMsg(msg);
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  const toggleSummarySection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    setGeneratedDataUrl(null);
  };

  const handleDownloadPng = async () => {
    if (!captureRef.current) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const dataUrl = await captureNodeToPng(captureRef.current);
      setGeneratedDataUrl(dataUrl);
      const safeName = (board.nickname.trim() || 'lookback').replace(
        /[^\w가-힣-]/g,
        ''
      );
      downloadDataUrl(
        dataUrl,
        `${safeName}-${board.year}-${board.nextYear}-${ratio}.png`
      );
      setStatusMsg(
        'PNG 이미지를 저장했습니다. (모바일에서 저장이 안 되면 아래 이미지를 길게 눌러 저장하세요)'
      );
    } catch {
      setStatusMsg('이미지 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    if (!captureRef.current) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const blob = await captureNodeToBlob(captureRef.current);
      const file = new File(
        [blob],
        `lookback-${board.year}-${board.nextYear}-${ratio}.png`,
        { type: 'image/png' }
      );

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${board.year} 연말 정산 영수증`,
          text: `나의 ${board.year} 연말 정산 영수증 & ${board.nextYear} 새해 주문서`,
          files: [file],
        });
        setStatusMsg('공유를 완료했습니다.');
      } else {
        const url = URL.createObjectURL(blob);
        setGeneratedDataUrl(url);
        downloadDataUrl(url, file.name);
        setStatusMsg(
          '이 브라우저는 파일 직접 공유를 지원하지 않아 PNG로 저장했습니다.'
        );
      }
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') {
        setStatusMsg('공유 중 문제가 발생했습니다. 이미지 저장을 이용해주세요.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyImage = async () => {
    if (!captureRef.current) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      await copyNodeImageToClipboard(captureRef.current);
      flashCopied('image', '영수증 이미지를 클립보드에 복사했습니다.');
    } catch {
      setStatusMsg(
        '이미지 복사를 지원하지 않는 브라우저입니다. PNG 저장을 이용해주세요.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCopyShareLink = async () => {
    try {
      const url = encodeShareUrl(board, activeSelectedIds);
      await navigator.clipboard.writeText(url);
      flashCopied('link', '읽기 전용 공유 링크를 복사했습니다!');
    } catch {
      setStatusMsg('링크 복사에 실패했습니다.');
    }
  };

  const handleCopyText = async () => {
    try {
      const summary = buildTextSummary(board, activeSelectedIds);
      await navigator.clipboard.writeText(summary);
      flashCopied('text', '텍스트 요약을 클립보드에 복사했습니다.');
    } catch {
      setStatusMsg('텍스트 복사에 실패했습니다.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(board, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, `lookback-${board.year}-backup.json`);
    URL.revokeObjectURL(url);
    setStatusMsg('JSON 백업 파일을 내려받았습니다.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const clean = sanitizeBoard(parsed);
      if (!clean) {
        setStatusMsg('올바른 Look Back 백업 JSON 파일이 아닙니다.');
        return;
      }
      onImportBoard(clean);
      setStatusMsg('백업 파일을 성공적으로 불러왔습니다.');
    } catch {
      setStatusMsg('JSON 파일을 읽는 중 오류가 발생했습니다.');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="export-dialog-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl rounded-xl p-0 shadow-2xl"
    >
      <div className="flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-dashed border-[var(--border-dash)]">
          <div>
            <h1
              id="export-dialog-title"
              className="font-receipt text-base font-bold"
            >
              미리보기 · 이미지 저장 &amp; 공유
            </h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              비율과 테마를 고른 뒤 바로 저장하거나 공유하세요
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-w-9 min-h-9 inline-flex items-center justify-center rounded-md text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="shrink-0 px-5 py-3 border-b border-[var(--border-solid)] space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['poster', '긴 영수증'],
                  ['story', '스토리 9:16'],
                  ['feed', '피드 4:5'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={ratio === key}
                  onClick={() => {
                    setRatio(key);
                    setGeneratedDataUrl(null);
                  }}
                  className={`min-h-8 px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    ratio === key
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                      : 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-md border border-[var(--border-solid)] overflow-hidden">
              {(
                [
                  ['auto', '현재'],
                  ['light', '라이트'],
                  ['dark', '다크'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={exportTheme === mode}
                  onClick={() => {
                    setExportTheme(mode);
                    setGeneratedDataUrl(null);
                  }}
                  className={`min-h-8 px-2.5 py-1 text-xs cursor-pointer ${
                    exportTheme === mode
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] font-semibold'
                      : 'bg-[var(--bg-receipt)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Options checkboxes */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[var(--ink-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={board.hideEmptyInExport}
                onChange={(e) => onHideEmptyChange(e.target.checked)}
                className="cursor-pointer"
              />
              빈 섹션 숨김
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={board.showServiceUrlInExport}
                onChange={(e) => onShowUrlChange(e.target.checked)}
                className="cursor-pointer"
              />
              하단 주소 표시
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={board.showStampInExport}
                onChange={(e) => onShowStampChange(e.target.checked)}
                className="cursor-pointer"
              />
              정산 도장
            </label>
          </div>

          {/* Summary card section picker for fixed Story / Feed ratios */}
          {ratio !== 'poster' && (
            <div className="pt-2 border-t border-dashed border-[var(--border-dash)] space-y-1.5">
              <div className="text-[11px] text-[var(--ink-secondary)]">
                {ratio === 'story' ? '9:16 스토리' : '4:5 피드'} 요약 카드에 담을 섹션 선택 (3~4개 추천):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {candidateSections.map((sec) => {
                  const active = selectedIds.has(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSummarySection(sec.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition ${
                        active
                          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] border-transparent'
                          : 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] border-[var(--border-solid)]'
                      }`}
                    >
                      {sec.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Primary Action Buttons + Collapsible "More" */}
        <div className="shrink-0 px-5 py-3 border-b border-[var(--border-solid)] bg-[var(--bg-inset)]/60 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleDownloadPng}
              className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              이미지 저장 (PNG)
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={handleNativeShare}
              className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              이미지 공유
            </button>

            <button
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
              className="min-h-10 inline-flex items-center gap-1 px-3 py-2 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
            >
              <span>더보기</span>
              {moreOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {moreOpen && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={handleCopyImage}
                className="min-h-8 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
              >
                {copiedType === 'image' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                이미지 복사
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="min-h-8 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] cursor-pointer"
              >
                {copiedType === 'link' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
                링크 공유 복사
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="min-h-8 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] cursor-pointer"
              >
                {copiedType === 'text' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                ) : (
                  <FileText className="w-3.5 h-3.5" />
                )}
                텍스트 복사
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="min-h-8 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                JSON 백업
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-8 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5" />
                JSON 복원
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
            </div>
          )}
        </div>

        {statusMsg && (
          <div
            role="status"
            aria-live="polite"
            className="shrink-0 px-5 py-2 text-xs font-medium text-[var(--accent)] bg-[var(--bg-inset)] border-b border-[var(--border-solid)]"
          >
            {statusMsg}
          </div>
        )}

        {/* Auto-scaled Preview Stage (fits mobile 390px cleanly without horizontal cutoff) */}
        <div
          ref={previewContainerRef}
          className="flex-1 min-h-0 p-3 sm:p-5 overflow-y-auto overscroll-contain bg-[var(--bg-desk)] flex flex-col items-center gap-4"
        >
          <div
            className="shrink-0"
            style={{
              width: `${Math.round(canvasBaseWidth * previewScale)}px`,
            }}
          >
            <div
              style={{
                width: `${canvasBaseWidth}px`,
                transform: `scale(${previewScale})`,
                transformOrigin: 'top left',
              }}
            >
              <ReceiptExportCanvas
                board={board}
                ratio={ratio}
                themeMode={exportTheme}
                selectedSectionIds={activeSelectedIds}
              />
            </div>
          </div>

          {generatedDataUrl && (
            <div className="shrink-0 w-full max-w-md text-center space-y-2 pt-3 border-t border-dashed border-[var(--border-dash)]">
              <p className="text-xs text-[#f2ece0]">
                모바일 Safari·카카오톡 등에서 자동 저장이 안 될 경우 아래 이미지를 길게 눌러 사진첩에 저장하세요.
              </p>
              <img
                src={generatedDataUrl}
                alt="생성된 연말 영수증 이미지"
                className="max-w-full mx-auto rounded-lg border border-white/20"
              />
            </div>
          )}
        </div>

        {/* Privacy Notice Footer (2-2) */}
        <div className="shrink-0 px-5 py-2.5 border-t border-[var(--border-solid)] bg-[var(--bg-receipt)] flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-secondary)]">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>
            작성한 내용은 서버에 저장되지 않고 내 브라우저에만 안전하게 보관됩니다.
          </span>
        </div>
      </div>

      {/* Off-screen unscaled capture node for crisp 2x native PNG export */}
      {open && (
        <div
          aria-hidden="true"
          className="fixed -left-[9999px] top-0 pointer-events-none"
        >
          <div ref={captureRef} className="inline-block">
            <ReceiptExportCanvas
              board={board}
              ratio={ratio}
              themeMode={exportTheme}
              selectedSectionIds={activeSelectedIds}
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
