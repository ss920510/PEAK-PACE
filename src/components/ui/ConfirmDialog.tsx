import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = '確認',
  cancelLabel = '取消',
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={() => !busy && onCancel()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-[16px] bg-white p-5 shadow-xl safe-pb sm:max-w-sm sm:rounded-[16px] sm:pb-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {tone === 'danger' && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--status-danger-bg)] text-[var(--status-danger)]">
                <AlertTriangle className="h-4 w-4" strokeWidth={2.2} />
              </span>
            )}
            <h2
              id="confirm-dialog-title"
              className="text-base font-bold text-[var(--color-text-primary)]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="關閉對話框"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-page)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p
          id="confirm-dialog-desc"
          className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]"
        >
          {description}
        </p>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="min-h-[48px] flex-1 rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-sm font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-page)] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`min-h-[48px] flex-1 rounded-[10px] px-4 text-sm font-semibold text-white transition disabled:opacity-50 ${
              tone === 'danger'
                ? 'bg-[var(--status-danger)] hover:bg-red-800'
                : 'bg-[var(--color-brand-accessible)] hover:bg-[var(--color-brand-hover)]'
            }`}
          >
            {busy ? '處理中…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
