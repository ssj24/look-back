import { useEffect, useRef, useState } from 'react';
import { domToBlob, domToPng } from 'modern-screenshot';
import {
  Check,
  Copy,
  Download,
  FileText,
  Link2,
  Loader2,
  Share2,
  X,
} from 'lucide-react';
import type {
  ExportRatio,
  ExportThemeMode,
  ReceiptBoard,
} from '../types/receipt';
import { buildTextSummary, encodeShareUrl } from '../utils/share';
import { ReceiptExportCanvas } from './ReceiptExportCanvas';

interface ExportShareDialogProps {
  open: boolean;
  board: ReceiptBoard;
  onHideEmptyChange: (hide: boolean) => void;
  onClose: () => void;
}

export function ExportShareDialog({
  open,
  board,
  onHideEmptyChange,
  onClose,
}: ExportShareDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);

  const [ratio, setRatio] = useState<ExportRatio>('poster');
  const [exportTheme, setExportTheme] = useState<ExportThemeMode>('auto');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'link' | 'text' | 'image' | null>(
    null
  );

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

  const flashCopied = (type: 'link' | 'text' | 'image', msg: string) => {
    setCopiedType(type);
    setStatusMsg(msg);
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  const capturePngDataUrl = async (): Promise<string | null> => {
    const node = captureRef.current;
    if (!node) return null;
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    return domToPng(node, {
      scale: 2,
      fetch: { requestInit: { mode: 'cors' } },
    });
  };

  const handleDownloadPng = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const dataUrl = await capturePngDataUrl();
      if (!dataUrl) return;
      setGeneratedDataUrl(dataUrl);

      const link = document.createElement('a');
      const safeName = (board.nickname.trim() || 'lookback').replace(
        /[^\w가-힣-]/g,
        ''
      );
      link.download = `${safeName}-${board.year}-${board.nextYear}-receipt.png`;
      link.href = dataUrl;
      link.click();
      setStatusMsg('PNG 이미지를 저장했습니다. (iOS는 아래 이미지를 길게 눌러 저장할 수 있어요)');
    } catch {
      setStatusMsg('이미지 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const node = captureRef.current;
      if (!node) return;
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const blob = await domToBlob(node, { scale: 2, type: 'image/png' });
      if (!blob) throw new Error('Failed to create image blob');

      const file = new File(
        [blob],
        `lookback-${board.year}-${board.nextYear}-receipt.png`,
        { type: 'image/png' }
      );

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${board.year} → ${board.nextYear} 연말 영수증`,
          text: '나의 연말 회고 & 새해 계획 영수증',
          files: [file],
        });
        setStatusMsg('공유를 완료했습니다.');
      } else {
        // Fallback: download PNG
        const url = URL.createObjectURL(blob);
        setGeneratedDataUrl(url);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.click();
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
    setBusy(true);
    setStatusMsg(null);
    try {
      const node = captureRef.current;
      if (!node) return;
      if (document.fonts?.ready) await document.fonts.ready;
      const blob = await domToBlob(node, { scale: 2, type: 'image/png' });
      if (!blob || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
        throw new Error('Clipboard image not supported');
      }
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      flashCopied('image', '영수증 이미지를 클립보드에 복사했습니다.');
    } catch {
      setStatusMsg('이미지 복사를 지원하지 않는 브라우저입니다. PNG 저장을 이용해주세요.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyShareLink = async () => {
    try {
      const url = encodeShareUrl(board);
      await navigator.clipboard.writeText(url);
      flashCopied('link', '읽기 전용 공유 링크를 복사했습니다! (서버 저장 없음)');
    } catch {
      setStatusMsg('링크 복사에 실패했습니다.');
    }
  };

  const handleCopyText = async () => {
    try {
      const summary = buildTextSummary(board);
      await navigator.clipboard.writeText(summary);
      flashCopied('text', '텍스트 요약을 클립보드에 복사했습니다.');
    } catch {
      setStatusMsg('텍스트 복사에 실패했습니다.');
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
      <div className="flex flex-col max-h-[90vh]">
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
              라이트/다크 영수증 테마와 비율을 고른 뒤 바로 저장하거나 공유하세요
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

        {/* Controls Bar */}
        <div className="shrink-0 px-5 py-3 border-b border-[var(--border-solid)] flex flex-wrap items-center justify-between gap-3 text-xs">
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
                onClick={() => {
                  setRatio(key);
                  setGeneratedDataUrl(null);
                }}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  ratio === key
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                    : 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
                  onClick={() => {
                    setExportTheme(mode);
                    setGeneratedDataUrl(null);
                  }}
                  className={`px-2 py-1 text-xs cursor-pointer ${
                    exportTheme === mode
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] font-semibold'
                      : 'bg-[var(--bg-receipt)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={board.hideEmptyInExport}
                onChange={(e) => onHideEmptyChange(e.target.checked)}
                className="cursor-pointer"
              />
              빈 섹션 숨김
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="shrink-0 px-5 py-3 border-b border-[var(--border-solid)] bg-[var(--bg-inset)]/60 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            이미지 저장 (PNG)
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleNativeShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            이미지 공유
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleCopyImage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[var(--bg-receipt)] border border-[var(--border-solid)] hover:border-[var(--ink-primary)] cursor-pointer"
          >
            {copiedType === 'text' ? (
              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            텍스트 복사
          </button>
        </div>

        {statusMsg && (
          <div
            role="status"
            aria-live="polite"
            className="px-5 py-2 text-xs font-medium text-[var(--accent)] bg-[var(--bg-inset)] border-b border-[var(--border-solid)]"
          >
            {statusMsg}
          </div>
        )}

        {/* Preview Stage */}
        <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto bg-[var(--bg-desk)] flex flex-col items-center gap-4">
          <div className="overflow-x-auto max-w-full">
            <div ref={captureRef} className="inline-block">
              <ReceiptExportCanvas
                board={board}
                ratio={ratio}
                themeMode={exportTheme}
              />
            </div>
          </div>

          {generatedDataUrl && (
            <div className="w-full max-w-md text-center space-y-2 pt-3 border-t border-dashed border-[var(--border-dash)]">
              <p className="text-xs text-[var(--ink-secondary)]">
                모바일 Safari 등에서 자동 저장이 안 될 경우 아래 이미지를 길게 눌러 사진첩에 저장하세요.
              </p>
              <img
                src={generatedDataUrl}
                alt="생성된 연말 영수증 이미지"
                className="max-w-full mx-auto rounded-lg border border-[var(--border-solid)]"
              />
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
