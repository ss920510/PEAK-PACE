import { useEffect, useState } from 'react';
import { Activity as ActivityIcon, RotateCcw, X } from 'lucide-react';
import { SPORT_CATEGORIES, type SportCategory } from '../../types/models';
import { type UnifiedCategoryFilterKey } from '../../lib/sportMeta';
import { CATEGORY_ICON_MAP } from './CategoryFilter';

export type StatusFilterValue = 'upcoming' | 'completed' | 'all';
export type YearFilterValue = 'all' | number;
export type FilterCategoryValue = UnifiedCategoryFilterKey;

export interface TimelineFilters {
  status: StatusFilterValue;
  category: FilterCategoryValue;
  year: YearFilterValue;
  showHolidays: boolean;
}

export const DEFAULT_TIMELINE_FILTERS: TimelineFilters = {
  status: 'all',
  category: 'all',
  year: 'all',
  showHolidays: true,
};

export function countActiveFilters(filters: TimelineFilters): number {
  let count = 0;
  if (filters.status !== DEFAULT_TIMELINE_FILTERS.status) count += 1;
  if (filters.category !== DEFAULT_TIMELINE_FILTERS.category) count += 1;
  if (filters.year !== DEFAULT_TIMELINE_FILTERS.year) count += 1;
  return count;
}

interface FilterModalProps {
  open: boolean;
  filters: TimelineFilters;
  availableYears: number[];
  onClose: () => void;
  onApply: (next: TimelineFilters) => void;
}

const STATUS_OPTIONS: Array<{ value: StatusFilterValue; label: string }> = [
  { value: 'upcoming', label: '即將到來' },
  { value: 'completed', label: '已完賽' },
  { value: 'all', label: '全部' },
];

const CATEGORY_OPTIONS: FilterCategoryValue[] = [
  'all',
  'marathon',
  'hiking',
  'harco',
  'weight',
  'harco_workout',
  'other',
];

export function FilterModal({
  open,
  filters,
  availableYears,
  onClose,
  onApply,
}: FilterModalProps) {
  const [draft, setDraft] = useState<TimelineFilters>(filters);

  useEffect(() => {
    if (open) {
      setDraft(filters);
    }
  }, [open, filters]);

  if (!open) return null;

  const handleReset = () => {
    setDraft(DEFAULT_TIMELINE_FILTERS);
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:max-w-md sm:rounded-[8px]"
      >
        {/* 標頭 */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <h2
            id="filter-modal-title"
            className="text-base font-bold text-[var(--text-primary)]"
          >
            篩選條件
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉篩選視窗"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 篩選內容 */}
        <div className="thin-scrollbar flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {/* 1. 狀態 */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              狀態
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {STATUS_OPTIONS.map((opt) => {
                const active = draft.status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, status: opt.value }))
                    }
                    className={`min-h-[42px] whitespace-nowrap rounded-[8px] border px-3 text-xs font-semibold transition ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[#D4D4D8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 運動類型 */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              運動類型
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {CATEGORY_OPTIONS.map((key) => {
                const active = draft.category === key;
                const Icon =
                  key === 'harco_workout'
                    ? ActivityIcon
                    : CATEGORY_ICON_MAP[key];
                const label =
                  key === 'all'
                    ? '全部類型'
                    : key === 'harco_workout'
                      ? 'HARCO'
                      : key === 'hiking'
                        ? '登山'
                        : SPORT_CATEGORIES[key as SportCategory].label;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, category: key }))
                    }
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border px-2.5 text-xs font-semibold transition ${
                      key === 'all' ? 'col-span-3' : ''
                    } ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[#D4D4D8]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 年份 */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              年份
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, year: 'all' }))}
                className={`min-h-[40px] whitespace-nowrap rounded-[8px] border px-3.5 text-xs font-semibold transition ${
                  draft.year === 'all'
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                    : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[#D4D4D8]'
                }`}
              >
                全部年份
              </button>
              {availableYears.map((yr) => {
                const active = draft.year === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, year: yr }))}
                    className={`tabular-nums min-h-[40px] whitespace-nowrap rounded-[8px] border px-3.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[#D4D4D8]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>
          {/* 4. 顯示台灣國定假日開關 */}
          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5">
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                顯示台灣國定假日
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                於日曆背景標示 2026–2028 國定假日與連假
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draft.showHolidays}
              aria-label="顯示台灣國定假日"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  showHolidays: !prev.showHolidays,
                }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                draft.showHolidays ? 'bg-[var(--accent-track)]' : 'bg-[#D4D4D8]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                  draft.showHolidays ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 底部操作列：重設 / 套用 */}
        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-4 py-3.5 safe-pb">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重設
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="min-h-[44px] flex-1 whitespace-nowrap rounded-[8px] bg-[var(--accent-track)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-track-hover)]"
          >
            套用篩選
          </button>
        </div>
      </div>
    </div>
  );
}
