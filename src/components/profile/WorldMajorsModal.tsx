import { useMemo, useState } from 'react';
import { Check, Footprints, X } from 'lucide-react';
import { WORLD_MARATHON_MAJORS } from '../../data/worldMajors';
import type { CompletedMajorEntry } from '../../types/models';
import { MajorCityMedal } from '../ui/MajorCityMedal';

const MAJOR_CITY_ZH: Record<string, string> = {
  'major-tokyo': '東京',
  'major-boston': '波士頓',
  'major-london': '倫敦',
  'major-sydney': '雪梨',
  'major-berlin': '柏林',
  'major-chicago': '芝加哥',
  'major-nyc': '紐約',
};

interface WorldMajorsModalProps {
  open: boolean;
  completedMap: Record<string, CompletedMajorEntry>;
  onClose: () => void;
  onChangeCompletedMap: (
    nextMap: Record<string, CompletedMajorEntry>
  ) => Promise<void>;
}

export function WorldMajorsModal({
  open,
  completedMap,
  onClose,
  onChangeCompletedMap,
}: WorldMajorsModalProps) {
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const completedCount = useMemo(() => {
    let count = 0;
    for (const major of WORLD_MARATHON_MAJORS) {
      if (completedMap[major.id]) count += 1;
    }
    return count;
  }, [completedMap]);

  if (!open) return null;

  const percent = Math.round(
    (completedCount / WORLD_MARATHON_MAJORS.length) * 100
  );

  const handleToggle = async (majorId: string) => {
    setError(null);
    setSavingId(majorId);
    try {
      const next = { ...completedMap };
      if (next[majorId]) {
        delete next[majorId];
      } else {
        next[majorId] = {
          year: String(new Date().getFullYear()),
          time: null,
        };
      }
      await onChangeCompletedMap(next);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '儲存七大馬紀錄失敗，請稍後再試。'
      );
    } finally {
      setSavingId(null);
    }
  };

  const currentYear = new Date().getFullYear();

  const handleUpdateField = async (
    majorId: string,
    field: 'year' | 'time',
    value: string
  ) => {
    setError(null);
    const trimmed = value.trim();
    if (field === 'year' && trimmed.length === 4) {
      const numericYear = Number(trimmed);
      if (Number.isNaN(numericYear) || numericYear > currentYear) {
        setError(`完賽年份不可超過今年（${currentYear} 年）。`);
        return;
      }
    }
    setSavingId(majorId);
    try {
      const current = completedMap[majorId] ?? {};
      const next = {
        ...completedMap,
        [majorId]: {
          ...current,
          [field]: trimmed || null,
        },
      };
      await onChangeCompletedMap(next);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '更新完賽紀錄失敗，請稍後再試。'
      );
    } finally {
      setSavingId(null);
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
        aria-labelledby="majors-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:max-w-lg sm:rounded-[8px]"
      >
        {/* 頂部標題與進度條 */}
        <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Footprints
                className="h-4 w-4 text-[var(--cat-marathon-text)]"
                strokeWidth={2}
              />
              <h2
                id="majors-modal-title"
                className="text-base font-bold text-[var(--text-primary)]"
              >
                世界七大馬完成清單
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉世界七大馬清單"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-2.5 space-y-1.5">
            <div className="tabular-nums flex items-baseline justify-between text-xs">
              <span className="font-bold text-[var(--cat-marathon-text)]">
                {completedCount} / 7 場
              </span>
              <span className="font-semibold text-[var(--text-secondary)]">
                完成率 {percent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                style={{ width: `${percent}%` }}
                className="h-full bg-[var(--cat-marathon-text)] transition-all"
              />
            </div>
          </div>
        </div>

        {/* 7 場世界大滿貫馬拉松：頂部完整七城市地標獎章收藏牆 ＋ 逐場紀錄 */}
        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-4 safe-pb">
          <div className="my-3 flex flex-wrap justify-center gap-x-3 gap-y-3 rounded-[12px] bg-[var(--color-bg-page)] p-3.5">
            {WORLD_MARATHON_MAJORS.map((major) => {
              const record = completedMap[major.id];
              return (
                <button
                  key={`medal-${major.id}`}
                  type="button"
                  disabled={savingId === major.id}
                  onClick={() => void handleToggle(major.id)}
                  className="w-[calc(25%-10px)] min-w-[64px] max-w-[76px] transition hover:opacity-85 disabled:opacity-50"
                >
                  <MajorCityMedal
                    majorId={major.id}
                    cityName={MAJOR_CITY_ZH[major.id] ?? major.name}
                    unlocked={Boolean(record)}
                    year={record?.year}
                    size="md"
                  />
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
          {error && (
            <div className="my-2.5 rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          {WORLD_MARATHON_MAJORS.map((major) => {
            const entry = completedMap[major.id];
            const isDone = Boolean(entry);
            const isBusy = savingId === major.id;

            return (
              <div key={major.id} className="py-3">
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggle(major.id)}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left disabled:opacity-60"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border transition ${
                        isDone
                          ? 'border-[var(--cat-marathon-text)] bg-[var(--cat-marathon-text)] text-white'
                          : 'border-[#D4D4D8] bg-white'
                      }`}
                    >
                      {isDone && (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-sm font-bold ${
                            isDone
                              ? 'text-[var(--cat-marathon-text)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {major.name}
                        </span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {major.englishName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                        {major.city} · 通常於 {major.typicalMonth} 舉辦
                      </p>
                    </div>
                  </button>

                  {isDone && (
                    <span className="shrink-0 rounded-[4px] bg-[var(--cat-marathon-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--cat-marathon-text)]">
                      已完賽
                    </span>
                  )}
                </div>

                {/* 勾選後顯示完賽年份與成績輸入框 */}
                {isDone && (
                  <div className="mt-2.5 grid grid-cols-2 gap-2 pl-8">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                        完賽年份
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={entry?.year || ''}
                        disabled={isBusy}
                        onChange={(e) =>
                          void handleUpdateField(
                            major.id,
                            'year',
                            e.target.value
                          )
                        }
                        placeholder={`例：${currentYear}`}
                        aria-label={`${major.name}完賽年份`}
                        className="tabular-nums h-9 w-full rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                        完賽成績
                      </label>
                      <input
                        type="text"
                        maxLength={16}
                        value={entry?.time || ''}
                        disabled={isBusy}
                        onChange={(e) =>
                          void handleUpdateField(
                            major.id,
                            'time',
                            e.target.value
                          )
                        }
                        placeholder="例：3:45:00"
                        aria-label={`${major.name}完賽成績`}
                        className="tabular-nums h-9 w-full rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
}
