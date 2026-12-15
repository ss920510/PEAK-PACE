import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
} from 'lucide-react';
import {
  SPORT_CATEGORIES,
  getActivityCategoryDisplayName,
  type Activity,
  type RsvpStatus,
  type UserProfile,
} from '../../types/models';
import {
  formatActivityDateRange,
  formatDateOnly,
  getDeadlineCountdown,
  isMultiDayEvent,
  isPastActivity,
} from '../../lib/dateUtils';
import { CATEGORY_ICON_MAP } from './CategoryFilter';
import { getTaiwanHoliday } from '../../data/taiwanHolidays';
import { RsvpSelector } from './RsvpSelector';
import { RsvpAvatarGroup } from './RsvpAvatarGroup';
import { ActivityDetailModal } from './ActivityDetailModal';

interface CalendarViewProps {
  activities: Activity[];
  currentUid: string;
  usersById: Record<string, UserProfile>;
  busyRsvpId: string | null;
  showHolidays?: boolean;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onOpenComplete: (activity: Activity) => void;
  onOpenInviteCompanion: (activity: Activity) => void;
  onCreateOnDate: (dateKey: string) => void;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
}

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
const YEAR_OPTIONS = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, idx) => MIN_YEAR + idx
);
const MONTH_INDICES = Array.from({ length: 12 }, (_, idx) => idx);

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toMonthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

function stripLeadingYear(title: string): string {
  const cleaned = title.replace(/^\d{4}\s*年?\s*/, '').trim();
  return cleaned || title;
}

interface SingleDayChip {
  key: string;
  activity: Activity;
  kind: 'event' | 'deadline';
  shortTitle: string;
  bgColor: string;
  textColor: string;
}

interface MultiDaySegment {
  key: string;
  activity: Activity;
  shortTitle: string;
  startCol: number;
  spanCols: number;
  isStartSegment: boolean;
  isEndSegment: boolean;
  bgColor: string;
  textColor: string;
}

export function CalendarView({
  activities,
  currentUid,
  usersById,
  busyRsvpId,
  showHolidays = true,
  onSelectRsvp,
  onOpenDiscussion,
  onOpenComplete,
  onOpenInviteCompanion,
  onCreateOnDate,
  onEdit,
  onDelete,
}: CalendarViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  // 快速年月選擇器狀態
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(today.getFullYear());
  const pickerRef = useRef<HTMLDivElement | null>(null);

  // 點擊活動標籤／色帶／清單卡片時開啟完整詳細資料視窗
  const [modalActivityId, setModalActivityId] = useState<string | null>(null);

  // 點擊選擇器外部時自動收合
  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [pickerOpen]);

  // 統計哪些 YYYY-MM 月份有排定活動或報名截止日（供年月選擇器橘點標記）
  const monthsWithActivities = useMemo(() => {
    const set = new Set<string>();
    for (const act of activities) {
      set.add(toMonthKey(act.eventDate.getFullYear(), act.eventDate.getMonth()));
      if (act.endDate && isMultiDayEvent(act.eventDate, act.endDate)) {
        const cursor = new Date(
          act.eventDate.getFullYear(),
          act.eventDate.getMonth(),
          1
        );
        const endMonth = new Date(
          act.endDate.getFullYear(),
          act.endDate.getMonth(),
          1
        );
        while (cursor <= endMonth) {
          set.add(toMonthKey(cursor.getFullYear(), cursor.getMonth()));
          cursor.setMonth(cursor.getMonth() + 1);
        }
      }
      if (act.registrationDeadline && !act.completed) {
        set.add(
          toMonthKey(
            act.registrationDeadline.getFullYear(),
            act.registrationDeadline.getMonth()
          )
        );
      }
    }
    return set;
  }, [activities]);

  // 分離跨日活動與單日／截止標籤
  const { multiDayActivities, singleChipsByDate } = useMemo(() => {
    const multi: Activity[] = [];
    const map = new Map<string, SingleDayChip[]>();

    const pushChip = (dateKey: string, chip: SingleDayChip) => {
      const list = map.get(dateKey);
      if (list) {
        list.push(chip);
      } else {
        map.set(dateKey, [chip]);
      }
    };

    const sorted = [...activities].sort(
      (a, b) => a.eventDate.getTime() - b.eventDate.getTime()
    );

    for (const act of sorted) {
      const catMeta = SPORT_CATEGORIES[act.category];
      const shortTitle = stripLeadingYear(act.title);

      if (isMultiDayEvent(act.eventDate, act.endDate)) {
        multi.push(act);
      } else {
        pushChip(toDateKey(act.eventDate), {
          key: `ev-${act.id}`,
          activity: act,
          kind: 'event',
          shortTitle,
          bgColor: catMeta.bgVar,
          textColor: catMeta.textVar,
        });
      }

      if (act.registrationDeadline && !act.completed) {
        pushChip(toDateKey(act.registrationDeadline), {
          key: `dl-${act.id}`,
          activity: act,
          kind: 'deadline',
          shortTitle,
          bgColor: '#FEF2F2',
          textColor: '#DC2626',
        });
      }
    }

    return { multiDayActivities: multi, singleChipsByDate: map };
  }, [activities]);

  // 依週分組產生 5 或 6 列（每列 7 天：日～六）
  const calendarWeeks = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;

    const cells: Array<{
      date: Date;
      key: string;
      day: number;
      inCurrentMonth: boolean;
    }> = [];

    for (let i = 0; i < totalCells; i += 1) {
      const date = new Date(viewYear, viewMonth, i - startWeekday + 1);
      cells.push({
        date,
        key: toDateKey(date),
        day: date.getDate(),
        inCurrentMonth:
          date.getFullYear() === viewYear && date.getMonth() === viewMonth,
      });
    }

    const weeks: Array<{
      weekKey: string;
      days: typeof cells;
      multiDaySegments: MultiDaySegment[];
    }> = [];

    for (let w = 0; w < cells.length; w += 7) {
      const weekDays = cells.slice(w, w + 7);
      const weekStartKey = weekDays[0].key;
      const weekEndKey = weekDays[6].key;

      const segments: MultiDaySegment[] = [];
      for (const act of multiDayActivities) {
        if (!act.endDate) continue;
        const startKey = toDateKey(act.eventDate);
        const endKey = toDateKey(act.endDate);

        if (endKey < weekStartKey || startKey > weekEndKey) continue;

        const clampedStart = startKey < weekStartKey ? weekStartKey : startKey;
        const clampedEnd = endKey > weekEndKey ? weekEndKey : endKey;

        const startCol = weekDays.findIndex((d) => d.key === clampedStart);
        const endCol = weekDays.findIndex((d) => d.key === clampedEnd);
        if (startCol === -1 || endCol === -1) continue;

        const catMeta = SPORT_CATEGORIES[act.category];
        segments.push({
          key: `md-${act.id}-${weekStartKey}`,
          activity: act,
          shortTitle: stripLeadingYear(act.title),
          startCol,
          spanCols: endCol - startCol + 1,
          isStartSegment: startKey >= weekStartKey,
          isEndSegment: endKey <= weekEndKey,
          bgColor: catMeta.bgVar,
          textColor: catMeta.textVar,
        });
      }

      weeks.push({
        weekKey: weekStartKey,
        days: weekDays,
        multiDaySegments: segments,
      });
    }

    return weeks;
  }, [viewYear, viewMonth, multiDayActivities]);

  const upcomingActivities = useMemo(() => {
    return activities
      .filter((a) => !a.completed && !isPastActivity(a.eventDate))
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  }, [activities]);

  const activeModalActivity = useMemo(
    () => activities.find((a) => a.id === modalActivityId) ?? null,
    [activities, modalActivityId]
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear > MIN_YEAR) {
        setViewYear((y) => y - 1);
        setViewMonth(11);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      if (viewYear < MAX_YEAR) {
        setViewYear((y) => y + 1);
        setViewMonth(0);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setPickerOpen(false);
  };

  const handleTogglePicker = () => {
    if (!pickerOpen) {
      setPickerYear(viewYear);
    }
    setPickerOpen((prev) => !prev);
  };

  const handlePickMonth = (monthIndex: number) => {
    setViewYear(pickerYear);
    setViewMonth(monthIndex);
    setPickerOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* 日曆主卡片 */}
      <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        {/* 日曆頂部控制列（含快速選擇年月按鈕） */}
        <div
          ref={pickerRef}
          className="relative flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-2.5 sm:px-4"
        >
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="上個月"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-white text-[var(--text-primary)] transition hover:bg-[var(--bg-page)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleTogglePicker}
              aria-expanded={pickerOpen}
              aria-label="快速選擇年份與月份"
              className={`tabular-nums inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-[8px] border px-2.5 text-sm font-bold text-[var(--text-primary)] transition sm:px-3 sm:text-base ${
                pickerOpen
                  ? 'border-[var(--text-primary)] bg-[var(--bg-page)]'
                  : 'border-[var(--border-subtle)] bg-white hover:bg-[var(--bg-page)]'
              }`}
            >
              <span>
                {viewYear} 年 {String(viewMonth + 1).padStart(2, '0')} 月
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${
                  pickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="下個月"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-white text-[var(--text-primary)] transition hover:bg-[var(--bg-page)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoToday}
            className="min-h-[36px] whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-page)]"
          >
            回到今天
          </button>

          {/* 快速選擇年月展開面板（2000 ～ 2100 年 + 3x4 月份格） */}
          {pickerOpen && (
            <div
              role="dialog"
              aria-label="選擇年份與月份"
              className="absolute left-3 right-3 top-full z-30 mt-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 sm:left-4 sm:right-auto sm:w-72"
            >
              {/* 上方年份選擇列（2000 ~ 2100） */}
              <div className="mb-3 flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  disabled={pickerYear <= MIN_YEAR}
                  onClick={() =>
                    setPickerYear((y) => Math.max(MIN_YEAR, y - 1))
                  }
                  aria-label="前一年"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-page)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <select
                  aria-label="選擇年份"
                  value={pickerYear}
                  onChange={(e) => setPickerYear(Number(e.target.value))}
                  className="tabular-nums h-9 flex-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
                >
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr} 年
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={pickerYear >= MAX_YEAR}
                  onClick={() =>
                    setPickerYear((y) => Math.min(MAX_YEAR, y + 1))
                  }
                  aria-label="後一年"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-page)] disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* 3x4 月份格（有活動的月份下方顯示極小賽道橘圓點） */}
              <div className="grid grid-cols-3 gap-1.5">
                {MONTH_INDICES.map((monthIdx) => {
                  const isCurrentSelected =
                    pickerYear === viewYear && monthIdx === viewMonth;
                  const hasItems = monthsWithActivities.has(
                    toMonthKey(pickerYear, monthIdx)
                  );
                  return (
                    <button
                      key={monthIdx}
                      type="button"
                      onClick={() => handlePickMonth(monthIdx)}
                      className={`tabular-nums flex min-h-[42px] flex-col items-center justify-center rounded-[6px] border text-xs font-semibold transition ${
                        isCurrentSelected
                          ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                          : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[#D4D4D8] hover:bg-[var(--bg-page)]'
                      }`}
                    >
                      <span>{monthIdx + 1} 月</span>
                      <span className="mt-0.5 h-1.5">
                        {hasItems && (
                          <span
                            title="本月有排定行程"
                            className="block h-1.5 w-1.5 rounded-full bg-[var(--accent-track)]"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 星期標題列 */}
        <div className="grid grid-cols-7 border-b border-[var(--border-subtle)] bg-[var(--bg-page)] text-center">
          {WEEKDAY_HEADERS.map((label, idx) => (
            <div
              key={label}
              className={`py-1.5 text-[11px] font-semibold ${
                idx === 0 || idx === 6
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        {/* 週列網格：自然高度撐開，跨日色帶與單日標籤皆允許自動換行完整顯示 */}
        <div className="divide-y divide-[var(--border-subtle)] overflow-hidden">
          {calendarWeeks.map((week) => (
            <div
              key={week.weekKey}
              className="relative min-h-[96px] sm:min-h-[112px]"
            >
              {/* 底層 7 欄背景與點擊空白處新增活動感應區 */}
              <div className="absolute inset-0 grid grid-cols-7 divide-x divide-[var(--border-subtle)]">
                {week.days.map((cell) => {
                  const holidayLabel = showHolidays
                    ? getTaiwanHoliday(cell.key)
                    : null;
                  return (
                    <div
                      key={cell.key}
                      role="button"
                      tabIndex={0}
                      aria-label={`${cell.key}${holidayLabel ? ` ${holidayLabel}` : ''}，點擊空白處新增活動`}
                      onClick={() => onCreateOnDate(cell.key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onCreateOnDate(cell.key);
                        }
                      }}
                      className={`group cursor-pointer transition ${
                        !cell.inCurrentMonth
                          ? 'bg-[#FAFAFA] hover:bg-[#F4F4F5]'
                          : 'bg-white hover:bg-[var(--bg-page)]/70'
                      }`}
                    >
                      <div className="hidden justify-end p-1 lg:flex">
                        <span
                          aria-hidden="true"
                          className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] text-[var(--text-secondary)] opacity-0 transition group-hover:opacity-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 前景自然流內容：1) 日期＋假日  2) 跨日相連色帶（可自動換行） 3) 單日與截止標籤（可自動換行） */}
              <div className="pointer-events-none relative z-10 flex flex-col pb-1">
                {/* 1. 日期數字與國定假日 */}
                <div className="grid grid-cols-7">
                  {week.days.map((cell) => {
                    const isToday = cell.key === todayKey;
                    const holidayLabel = showHolidays
                      ? getTaiwanHoliday(cell.key)
                      : null;

                    return (
                      <div
                        key={`hd-${cell.key}`}
                        className="flex flex-col items-center px-0.5 pt-1 sm:flex-row sm:items-center sm:gap-1 sm:px-1.5 sm:pt-1.5"
                      >
                        <span
                          className={`tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                            isToday
                              ? 'border border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                              : holidayLabel
                                ? cell.inCurrentMonth
                                  ? 'text-[#DC2626]'
                                  : 'text-[#DC2626]/50'
                                : cell.inCurrentMonth
                                  ? 'text-[var(--text-primary)]'
                                  : 'text-[#D4D4D8]'
                          }`}
                        >
                          {cell.day}
                        </span>
                        {holidayLabel && (
                          <span
                            className={`select-none truncate text-[10px] font-medium leading-[1.1] ${
                              cell.inCurrentMonth
                                ? 'text-[#B91C1C]'
                                : 'text-[#B91C1C]/45'
                            }`}
                          >
                            {holidayLabel}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 2. 跨日相連色帶（自然流、允許自動換行完整顯示活動名稱） */}
                {week.multiDaySegments.length > 0 && (
                  <div className="mt-1 space-y-1">
                    {week.multiDaySegments.map((seg) => {
                      const isDone = seg.activity.completed;
                      const radiusClass = `${
                        seg.isStartSegment
                          ? 'rounded-l-[4px] ml-0.5 sm:ml-1'
                          : 'rounded-l-none'
                      } ${
                        seg.isEndSegment
                          ? 'rounded-r-[4px] mr-0.5 sm:mr-1'
                          : 'rounded-r-none'
                      }`;

                      return (
                        <div key={seg.key} className="grid grid-cols-7">
                          <button
                            type="button"
                            title={`${isDone ? '【已完賽】' : ''}${seg.activity.title}（${formatActivityDateRange(
                              seg.activity.eventDate,
                              seg.activity.endDate
                            )}）`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalActivityId(seg.activity.id);
                            }}
                            style={{
                              gridColumn: `${seg.startCol + 1} / span ${seg.spanCols}`,
                              backgroundColor: isDone ? '#F4F4F5' : seg.bgColor,
                              color: isDone ? '#52525B' : seg.textColor,
                            }}
                            className={`pointer-events-auto block min-w-0 whitespace-normal break-words px-1 py-[3px] text-left text-[11px] font-semibold leading-[1.25] transition hover:opacity-90 [overflow-wrap:anywhere] sm:px-1.5 sm:text-[12px] ${
                              isDone ? 'border border-[#D4D4D8]' : ''
                            } ${radiusClass}`}
                          >
                            {isDone && (
                              <Check
                                aria-hidden="true"
                                className="mr-0.5 inline-block h-3 w-3 shrink-0 align-middle text-[#047857]"
                                strokeWidth={2.6}
                              />
                            )}
                            <span className="align-middle">{seg.shortTitle}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 3. 單日活動與報名截止標籤（自動換行完整顯示） */}
                <div className="mt-1 grid grid-cols-7">
                  {week.days.map((cell) => {
                    const singleChips = singleChipsByDate.get(cell.key) ?? [];
                    if (singleChips.length === 0) {
                      return <div key={`evcol-${cell.key}`} />;
                    }
                    const visibleSingle = singleChips.slice(0, 2);
                    const overflowCount =
                      singleChips.length - visibleSingle.length;

                    return (
                      <div
                        key={`evcol-${cell.key}`}
                        className="min-w-0 space-y-1 px-0.5 sm:px-1"
                      >
                        {visibleSingle.map((chip) => {
                          const isDone =
                            chip.kind === 'event' && chip.activity.completed;
                          return (
                            <button
                              key={chip.key}
                              type="button"
                              title={
                                chip.kind === 'deadline'
                                  ? `報名／抽籤截止：${chip.activity.title}`
                                  : `${isDone ? '【已完賽】' : ''}${chip.activity.title}`
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                setModalActivityId(chip.activity.id);
                              }}
                              style={{
                                backgroundColor: isDone
                                  ? '#F4F4F5'
                                  : chip.bgColor,
                                color: isDone ? '#52525B' : chip.textColor,
                              }}
                              className={`pointer-events-auto block w-full whitespace-normal break-words rounded-[4px] px-1 py-[3px] text-left text-[11px] font-semibold leading-[1.25] transition hover:opacity-85 [overflow-wrap:anywhere] sm:px-1.5 sm:text-[12px] ${
                                isDone ? 'border border-[#D4D4D8]' : ''
                              }`}
                            >
                              {chip.kind === 'deadline' && (
                                <>
                                  <span
                                    aria-hidden="true"
                                    className="mr-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#DC2626] align-middle sm:hidden"
                                  />
                                  <span className="mr-0.5 hidden h-3.5 w-3.5 items-center justify-center rounded-full bg-[#DC2626] align-middle text-[9px] font-bold leading-none text-white sm:inline-flex">
                                    截
                                  </span>
                                </>
                              )}
                              {isDone && (
                                <Check
                                  aria-hidden="true"
                                  className="mr-0.5 inline-block h-3 w-3 shrink-0 align-middle text-[#047857]"
                                  strokeWidth={2.6}
                                />
                              )}
                              <span className="align-middle">
                                {chip.shortTitle}
                              </span>
                            </button>
                          );
                        })}

                        {overflowCount > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalActivityId(singleChips[0].activity.id);
                            }}
                            className="pointer-events-auto tabular-nums block w-full px-1 text-left text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            +{overflowCount}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 精簡圖例 */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-[8px] border-t border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-[11px] text-[var(--text-secondary)] sm:px-4">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span
                style={{ backgroundColor: 'var(--cat-marathon-bg)' }}
                className="h-2.5 w-2.5 rounded-[3px] border border-[#1D4ED8]/30"
              />
              馬拉松
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                style={{ backgroundColor: 'var(--cat-hiking-bg)' }}
                className="h-2.5 w-2.5 rounded-[3px] border border-[#047857]/30"
              />
              百岳／爬山
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                style={{ backgroundColor: 'var(--cat-hybrid-bg)' }}
                className="h-2.5 w-2.5 rounded-[3px] border border-[#B45309]/30"
              />
              HYROX
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#DC2626] text-[9px] font-bold text-white">
                截
              </span>
              報名／抽籤截止
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-[#D4D4D8] bg-[#F4F4F5] text-[#047857]">
                <Check className="h-2.5 w-2.5" strokeWidth={2.8} />
              </span>
              已完賽
            </span>
          </div>
          <span className="hidden text-[11px] text-[var(--text-secondary)] sm:inline">
            點擊空白日期可直接新增活動
          </span>
        </div>
      </div>

      {/* 日曆正下方：所有即將到來的活動精簡清單（支援直接一鍵表態） */}
      <section aria-label="所有即將到來的活動" className="space-y-2.5">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            所有即將到來的活動
          </h3>
          <div className="h-px flex-1 bg-[var(--border-subtle)]" />
          <span className="tabular-nums text-xs font-medium text-[var(--text-secondary)]">
            {upcomingActivities.length} 項
          </span>
        </div>

        {upcomingActivities.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[#D4D4D8] bg-[var(--bg-card)] px-5 py-8 text-center">
            <CalendarDays className="mx-auto h-7 w-7 stroke-[1.5] text-[var(--text-secondary)]" />
            <p className="mt-2 text-xs font-semibold text-[var(--text-primary)]">
              目前篩選條件下沒有即將到來的活動
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {upcomingActivities.map((act) => {
              const catMeta = SPORT_CATEGORIES[act.category];
              const CategoryIcon = CATEGORY_ICON_MAP[act.category];
              const displayCategory = getActivityCategoryDisplayName(
                act.category,
                act.customSportName
              );
              const myStatus = act.rsvps[currentUid]?.status;
              const deadlineInfo = act.registrationDeadline
                ? getDeadlineCountdown(act.registrationDeadline)
                : null;

              const rsvpCounts: Record<RsvpStatus, number> = {
                going: 0,
                maybe: 0,
                not_going: 0,
              };
              for (const entry of Object.values(act.rsvps)) {
                if (entry.status in rsvpCounts) {
                  rsvpCounts[entry.status] += 1;
                }
              }

              return (
                <article
                  key={act.id}
                  onClick={() => setModalActivityId(act.id)}
                  className="cursor-pointer rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 transition hover:border-[#D4D4D8]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        style={{
                          backgroundColor: catMeta.bgVar,
                          color: catMeta.textVar,
                        }}
                        className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-semibold"
                      >
                        <CategoryIcon
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={1.9}
                        />
                        <span>{displayCategory}</span>
                      </span>

                      {act.completed && (
                        <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#047857]/35 bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {act.category === 'hiking' ? '已完登' : '已完賽'}
                        </span>
                      )}
                    </div>

                    <span className="tabular-nums shrink-0 text-xs font-medium text-[var(--text-secondary)]">
                      {act.eventDate.getFullYear()}
                    </span>
                  </div>

                  <h4 className="mt-1.5 break-words text-[15px] font-bold text-[var(--text-primary)]">
                    {act.title}
                  </h4>

                  <div className="tabular-nums mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      <Calendar className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                      {formatActivityDateRange(act.eventDate, act.endDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="max-w-[180px] truncate">
                        {act.location}
                      </span>
                    </span>
                    {!act.completed &&
                      act.registrationDeadline &&
                      deadlineInfo &&
                      !deadlineInfo.isExpired && (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            deadlineInfo.isUrgent
                              ? 'text-[var(--alert-deadline)]'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          截止 {formatDateOnly(act.registrationDeadline)}（
                          {deadlineInfo.label}）
                        </span>
                      )}
                  </div>

                  <div className="mt-3">
                    <RsvpSelector
                      currentStatus={myStatus}
                      disabled={busyRsvpId === act.id}
                      counts={rsvpCounts}
                      onSelect={(status) => onSelectRsvp(act.id, status)}
                    />
                  </div>

                  <div className="mt-2">
                    <RsvpAvatarGroup rsvps={act.rsvps} usersById={usersById} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 點擊色帶／標籤／卡片開啟完整詳細資料視窗 */}
      <ActivityDetailModal
        activity={activeModalActivity}
        currentUid={currentUid}
        usersById={usersById}
        rsvpBusy={
          activeModalActivity ? busyRsvpId === activeModalActivity.id : false
        }
        onClose={() => setModalActivityId(null)}
        onSelectRsvp={onSelectRsvp}
        onOpenDiscussion={onOpenDiscussion}
        onOpenComplete={onOpenComplete}
        onOpenInviteCompanion={onOpenInviteCompanion}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}
