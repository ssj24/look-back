import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RECEIPT_STORAGE_KEY } from '../store/useReceiptStore';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled by fallback recovery UI
  }

  handleDownloadRawBackup = () => {
    try {
      const raw = localStorage.getItem(RECEIPT_STORAGE_KEY) ?? '{}';
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lookback-recovery-backup.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore storage access failure
    }
  };

  handleResetAndReload = () => {
    try {
      localStorage.removeItem(RECEIPT_STORAGE_KEY);
    } catch {
      // Ignore storage access failure
    }
    window.location.href = window.location.pathname;
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-dvh flex items-center justify-center p-6 bg-[var(--bg-desk)] text-[var(--ink-primary)]">
        <div className="max-w-md w-full rounded-xl bg-[var(--bg-receipt)] border border-[var(--border-solid)] p-6 space-y-4 text-center shadow-xl">
          <div className="font-receipt text-xs tracking-widest text-[var(--ink-secondary)]">
            RECOVERY MODE
          </div>
          <h1 className="text-lg font-bold">
            저장된 데이터를 불러오는 중 문제가 발생했어요
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
            브라우저에 저장된 일부 데이터 형식이 맞지 않아 화면을 표시할 수
            없습니다. 아래 버튼으로 원본 백업을 내려받거나 초기화할 수 있어요.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={this.handleDownloadRawBackup}
              className="px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--bg-inset)] border border-[var(--border-solid)] cursor-pointer"
            >
              백업 파일 내려받기
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="px-3.5 py-2 rounded-md text-xs font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] cursor-pointer"
            >
              초기화하고 다시 시작
            </button>
          </div>
        </div>
      </div>
    );
  }
}
