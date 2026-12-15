import { useMemo, useState } from 'react';
import { Calendar, Check, Mountain, Search, X } from 'lucide-react';
import {
  BAIYUE_REGIONS,
  TAIWAN_BAIYUE,
  getBaiyueRegion,
  type BaiyueRegion,
} from '../../data/taiwanPeaks';
import type { CompletedBaiyueEntry } from '../../types/models';

interface BaiyueChecklistModalProps {
  open: boolean;
  completedMap: Record<string, CompletedBaiyueEntry>;
  linkedPeakIds: Set<string>;
  onClose: () => void;
  onChangeCompletedMap: (
    nextMap: Record<string, CompletedBaiyueEntry>
  ) => Promise<void>;
}

type ChecklistStatus = 'all' | 'done' | 'todo';

export function BaiyueChecklistModal({
  open,
  completedMap,
  linkedPeakIds,
  onClose,
  onChangeCompletedMap,
}: BaiyueChecklistModalProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ChecklistStatus>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | BaiyueRegion>('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const completedCount = useMemo(() => {
    let count = 0;
    for (const peak of TAIWAN_BAIYUE) {
      if (completedMap[peak.id] || linkedPeakIds.has(peak.id)) {
        count += 1;
      }
    }
    return count;
  }, [completedMap, linkedPeakIds]);

  const filteredPeaks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TAIWAN_BAIYUE.filter((peak) => {
      const isDone = Boolean(completedMap[peak.id] || linkedPeakIds.has(peak.id));
      if (statusFilter === 'done' && !isDone) return false;
      if (statusFilter === 'todo' && isDone) return false;

      const region = getBaiyueRegion(peak.id);
      if (regionFilter !== 'all' && region !== regionFilter) return false;

      if (!q) return true;
      return (
        peak.name.toLowerCase().includes(q) ||
        peak.county.toLowerCase().includes(q) ||
        region.toLowerCase().includes(q) ||
        String(peak.number).padStart(3, '0').includes(q) ||
        String(peak.elevation).includes(q)
      );
    });
  }, [search, statusFilter, regionFilter, completedMap, linkedPeakIds]);

  if (!open) return null;

  const percent = Math.round((completedCount / TAIWAN_BAIYUE.length) * 100);

  const handleTogglePeak = async (peakId: string) => {
    setError(null);
    setSavingId(peakId);
    try {
      const next = { ...completedMap };
      if (next[peakId]) {
        delete next[peakId];
      } else {
        const todayStr = new Date().toISOString().slice(0, 10);
        next[peakId] = { date: todayStr };
      }
      await onChangeCompletedMap(next);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '儲存百岳紀錄失敗，請稍後再試。'
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDateChange = async (peakId: string, dateValue: string) => {
    setError(null);
    setSavingId(peakId);
    try {
      const next = {
        ...completedMap,
        [peakId]: { date: dateValue.trim() || null },
      };
      await onChangeCompletedMap(next);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '更新登頂日期失敗，請稍後再試。'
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
        aria-labelledby="baiyue-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[85dvh] max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:h-[84dvh] sm:max-w-2xl sm:rounded-[8px]"
      >
        {/* 頂部標題與總進度條 */}
        <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mountain className="h-4 w-4 text-[#047857]" strokeWidth={2} />
              <h2
                id="baiyue-modal-title"
                className="text-base font-bold text-[var(--text-primary)]"
              >
                台灣百岳完成清單
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉百岳清單"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-2.5 space-y-1.5">
            <div className="tabular-nums flex items-baseline justify-between text-xs">
              <span className="font-bold text-[#047857]">
                {completedCount} / 100 座
              </span>
              <span className="font-semibold text-[var(--text-secondary)]">
                完成率 {percent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                style={{ width: `${percent}%` }}
                className="h-full bg-[#047857] transition-all"
              />
            </div>
          </div>
        </div>

        {/* 搜尋與篩選控制列 */}
        <div className="shrink-0 space-y-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3">
          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          {/* 搜尋框 */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋百岳山名、區域、縣市或編號（如：玉山、合歡）"
              className="min-h-[40px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-white pl-9 pr-8 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="清除搜尋"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-page)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 狀態篩選：全部 / 已完登 / 未完登 */}
          <div className="grid grid-cols-3 gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-white p-0.5">
            {(
              [
                { key: 'all', label: `全部 (100)` },
                { key: 'done', label: `已完登 (${completedCount})` },
                { key: 'todo', label: `未完登 (${100 - completedCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setStatusFilter(opt.key)}
                className={`tabular-nums min-h-[34px] whitespace-nowrap rounded-[6px] px-2 text-xs font-semibold transition ${
                  statusFilter === opt.key
                    ? 'bg-[var(--text-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* 區域／路線橫向篩選 */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setRegionFilter('all')}
              className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-[6px] border px-2.5 text-xs font-semibold transition ${
                regionFilter === 'all'
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              全部區域
            </button>
            {BAIYUE_REGIONS.map((region) => {
              const active = regionFilter === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-[6px] border px-2.5 text-xs font-semibold transition ${
                    active
                      ? 'border-[#047857] bg-[#047857] text-white'
                      : 'border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        {/* 百岳 100 座捲動清單 */}
        <div className="thin-scrollbar min-h-0 flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto px-4 safe-pb">
          {filteredPeaks.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-secondary)]">
              找不到符合條件的百岳項目。
            </div>
          ) : (
            filteredPeaks.map((peak) => {
              const manualEntry = completedMap[peak.id];
              const isLinkedFromActivity = linkedPeakIds.has(peak.id);
              const isDone = Boolean(manualEntry || isLinkedFromActivity);
              const region = getBaiyueRegion(peak.id);
              const isBusy = savingId === peak.id;

              return (
                <div key={peak.id} className="py-2.5">
                  <div className="flex items-start justify-between gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleTogglePeak(peak.id)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left disabled:opacity-60"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border transition ${
                          isDone
                            ? 'border-[#047857] bg-[#047857] text-white'
                            : 'border-[#D4D4D8] bg-white'
                        }`}
                      >
                        {isDone && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="tabular-nums font-mono text-[11px] text-[var(--text-secondary)]">
                            #{String(peak.number).padStart(3, '0')}
                          </span>
                          <span
                            className={`text-sm font-bold ${
                              isDone
                                ? 'text-[#047857]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {peak.name}
                          </span>
                          <span className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                            {region}
                          </span>
                          {isLinkedFromActivity && (
                            <span className="rounded-[4px] bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold text-[#047857]">
                              活動完登
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                          {peak.county}
                        </p>
                      </div>
                    </button>

                    <span className="tabular-nums shrink-0 pt-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                      {peak.elevation.toLocaleString('zh-TW')}m
                    </span>
                  </div>

                  {/* 已完登時顯示精簡登頂日期選填列 */}
                  {isDone && (
                    <div className="mt-2 flex items-center gap-2 pl-8">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        登頂日期
                      </span>
                      <input
                        type="date"
                        value={manualEntry?.date || ''}
                        disabled={isBusy}
                        onChange={(e) =>
                          void handleDateChange(peak.id, e.target.value)
                        }
                        aria-label={`${peak.name}登頂日期`}
                        className="tabular-nums h-8 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 text-xs text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
