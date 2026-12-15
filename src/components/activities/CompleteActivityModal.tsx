import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { Activity } from '../../types/models';

interface CompleteActivityModalProps {
  activity: Activity | null;
  onClose: () => void;
  onSubmit: (
    activityId: string,
    completed: boolean,
    note: string | null
  ) => Promise<void>;
}

export function CompleteActivityModal({
  activity,
  onClose,
  onSubmit,
}: CompleteActivityModalProps) {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activity) return;
    setNote(activity.completionNote || '');
    setError(null);
  }, [activity]);

  if (!activity) return null;

  const isHiking = activity.category === 'hiking';
  const actionWord = isHiking ? '完登' : '完賽';

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit(activity.id, true, note.trim() || null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '儲存失敗，請稍後再試。');
    } finally {
      setSaving(false);
    }
  };

  const handleUnmark = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSubmit(activity.id, false, null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新失敗，請稍後再試。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:max-w-md sm:rounded-[8px]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--cat-hiking-text)]" />
            <h2
              id="complete-modal-title"
              className="text-base font-bold text-[var(--text-primary)]"
            >
              {activity.completed
                ? `編輯${actionWord}紀錄`
                : `標記${actionWord}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="thin-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pt-4 safe-pb">
          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {activity.title}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              標記後將計入頂部共同戰績統計，並於卡片右上角蓋上「已{actionWord}」印章。
            </p>
          </div>

          <div>
            <label
              htmlFor="completion-note"
              className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
            >
              {actionWord}紀錄或成績（選填，最多 80 字）
            </label>
            <input
              id="completion-note"
              type="text"
              maxLength={80}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                isHiking
                  ? '例如：全員平安登頂・日出大景'
                  : '例如：Sub 70 達標、3:45:12 破 PB'
              }
              className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
            {activity.completed ? (
              <button
                type="button"
                disabled={saving}
                onClick={handleUnmark}
                className="min-h-[42px] whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3.5 text-xs font-semibold text-[var(--alert-deadline)] hover:bg-red-50 disabled:opacity-50"
              >
                取消{actionWord}
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-page)]"
              >
                取消
              </button>
            )}

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] whitespace-nowrap rounded-[8px] bg-[var(--accent-track)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-track-hover)] disabled:opacity-50"
            >
              {saving ? '儲存中…' : `確認${actionWord}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
