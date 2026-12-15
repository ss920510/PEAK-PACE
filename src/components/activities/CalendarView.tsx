import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
} from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import { formatDateOnly, isMultiDayEvent } from '../../lib/dateUtils';
import { getSportVisualMeta } from '../../lib/sportMeta';
import { getTaiwanHoliday } from '../../data/taiwanHolidays';
import { EventCard } from '../ui/EventCard';
import { EmptyState } from '../ui/EmptyState';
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

type ViewMode = 'list' | 'calendar';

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

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

interface DayMarker {
  id: string;
  color: string;
  kind: 'event' | 'deadline';
  activity: Activity;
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

  // 預設以「清單模式」呈現
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  // 快速年月選擇器
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(today.getFullYear());
  const pickerRef = useRef<HTMLDivElement | null>(null);

  // 活動詳情視窗
  const [modalActivityId, setModalActivityId] = useState<string | null>(null);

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

  // 1. 清單模式：依年份與月份群組化（時間由近到遠）
  const groupedByMonth = useMemo(() => {
    const sorted = [...activities].sort(
      (a, b) => a.eventDate.getTime() - b.eventDate.getTime()
    );

    const groups: Array<{
      key: string;
      year: number;
      month: number;
      label: string;
      items: Activity[];
    }> = [];

    const map = new Map<string, (typeof groups)[number]>();
    for (const act of sorted) {
      const y = act.eventDate.getFullYear();
      const m = act.eventDate.getMonth() + 1;
      const key = `${y}-${String(m).padStart(2, '0')}`;
      let group = map.get(key);
      if (!group) {
        group = {
          key,
          year: y,
          month: m,
          label: `${y} 年 ${m} 月`,
          items: [],
        };
        map.set(key, group);
        groups.push(group);
      }
      group.items.push(act);
    }

    return groups;
  }, [activities]);

  // 2. 月曆模式：建立每日精簡標記與該日活動對應表
  const { markersByDate, activitiesByDate, monthsWithActivities } =
    useMemo(() => {
      const markers = new Map<string, DayMarker[]>();
      const byDate = new Map<string, Activity[]>();
      const months = new Set<string>();

      const addMarker = (dateKey: string, marker: DayMarker) => {
        const list = markers.get(dateKey);
        if (list) list.push(marker);
        else markers.set(dateKey, [marker]);
      };

      const addAct = (dateKey: string, act: Activity) => {
        const list = byDate.get(dateKey);
        if (list) {
          if (!list.some((item) => item.id === act.id)) list.push(act);
        } else {
          byDate.set(dateKey, [act]);
        }
      };

      const sorted = [...activities].sort(
        (a, b) => a.eventDate.getTime() - b.eventDate.getTime()
      );

      for (const act of sorted) {
        const sport = getSportVisualMeta(
          act.category,
          act.customSportName,
          act.title
        );
        const start = new Date(
          act.eventDate.getFullYear(),
          act.eventDate.getMonth(),
          act.eventDate.getDate()
        );
        const end =
          act.endDate && isMultiDayEvent(act.eventDate, act.endDate)
            ? new Date(
                act.endDate.getFullYear(),
                act.endDate.getMonth(),
                act.endDate.getDate()
              )
            : start;

        const cursor = new Date(start);
        let guard = 0;
        while (cursor <= end && guard < 31) {
          const key = toDateKey(cursor);
          months.add(toMonthKey(cursor.getFullYear(), cursor.getMonth()));
          addMarker(key, {
            id: `ev-${act.id}-${key}`,
            color: act.completed ? '#9CA3AF' : sport.accentColor,
            kind: 'event',
            activity: act,
          });
          addAct(key, act);
          cursor.setDate(cursor.getDate() + 1);
          guard += 1;
        }

        if (act.registrationDeadline && !act.completed) {
          const dlKey = toDateKey(act.registrationDeadline);
          months.add(
            toMonthKey(
              act.registrationDeadline.getFullYear(),
              act.registrationDeadline.getMonth()
            )
          );
          addMarker(dlKey, {
            id: `dl-${act.id}`,
            color: 'var(--status-danger)',
            kind: 'deadline',
            activity: act,
          });
          addAct(dlKey, act);
        }
      }

      return {
        markersByDate: markers,
        activitiesByDate: byDate,
        monthsWithActivities: months,
      };
    }, [activities]);

  // 產生月曆日期格
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;

    return Array.from({ length: totalCells }, (_, i) => {
      const date = new Date(viewYear, viewMonth, i - startWeekday + 1);
      return {
        date,
        key: toDateKey(date),
        day: date.getDate(),
        inCurrentMonth:
          date.getFullYear() === viewYear && date.getMonth() === viewMonth,
      };
    });
  }, [viewYear, viewMonth]);

  const selectedDayActivities = useMemo(
    () => activitiesByDate.get(selectedDateKey) ?? [],
    [activitiesByDate, selectedDateKey]
  );

  const selectedDateObj = useMemo(
    () => parseDateKey(selectedDateKey),
    [selectedDateKey]
  );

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
    setSelectedDateKey(todayKey);
    setPickerOpen(false);
  };

  const handlePickMonth = (monthIndex: number) => {
    setViewYear(pickerYear);
    setViewMonth(monthIndex);
    setPickerOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* 檢視模式切換列：清單（預設） / 月曆 */}
      <div className="flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="活動檢視模式"
          className="inline-flex rounded-[10px] bg-[var(--color-bg-subtle)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] px-3.5 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <List className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>清單</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'calendar'}
            onClick={() => setViewMode('calendar')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] px-3.5 text-xs font-semibold transition ${
              viewMode === 'calendar'
                ? 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>月曆</span>
          </button>
        </div>

        <span className="tabular-nums text-xs font-medium text-[var(--color-text-secondary)]">
          共 {activities.length} 場活動
        </span>
      </div>

      {/* 模式 A：預設清單檢視（依年／月群組化） */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          {groupedByMonth.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="目前沒有符合條件的活動"
              description="調整篩選條件，或直接新增一場新的運動挑戰。"
              actionLabel="新增活動"
              onAction={() => onCreateOnDate(todayKey)}
            />
          ) : (
            groupedByMonth.map((group) => (
              <section key={group.key} className="space-y-3">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <h3 className="tabular-nums text-sm font-bold text-[var(--color-text-primary)]">
                    {group.label}
                  </h3>
                  <span className="tabular-nums text-xs font-medium text-[var(--color-text-secondary)]">
                    {group.items.length} 場
                  </span>
                </div>

                <div className="space-y-3">
                  {group.items.map((act) => (
                    <EventCard
                      key={act.id}
                      activity={act}
                      currentUid={currentUid}
                      usersById={usersById}
                      rsvpBusy={busyRsvpId === act.id}
                      onOpenDetail={(item) => setModalActivityId(item.id)}
                      onSelectRsvp={onSelectRsvp}
                      onOpenDiscussion={onOpenDiscussion}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      )}

      {/* 模式 B：精簡月曆檢視（弱化格線、點選日期後於下方呈現當日活動） */}
      {viewMode === 'calendar' && (
        <div className="space-y-5">
          <div className="rounded-[16px] bg-[var(--color-bg-card)] p-4">
            {/* 月曆頂部控制列 */}
            <div
              ref={pickerRef}
              className="relative mb-3 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="上個月"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-page)]"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!pickerOpen) setPickerYear(viewYear);
                    setPickerOpen((prev) => !prev);
                  }}
                  aria-expanded={pickerOpen}
                  aria-label="快速選擇年份與月份"
                  className="tabular-nums inline-flex min-h-[40px] items-center gap-1 rounded-[10px] px-2.5 text-sm font-bold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-page)] sm:text-base"
                >
                  <span>
                    {viewYear} 年 {viewMonth + 1} 月
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--color-text-secondary)] transition-transform ${
                      pickerOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="下個月"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-page)]"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleGoToday}
                className="min-h-[38px] rounded-[8px] bg-[var(--color-bg-page)] px-3 text-xs font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-subtle)]"
              >
                今天
              </button>

              {/* 年月快速選擇面板 */}
              {pickerOpen && (
                <div
                  role="dialog"
                  aria-label="選擇年份與月份"
                  className="absolute left-0 right-0 top-full z-30 mt-2 rounded-[12px] border border-[var(--color-border)] bg-white p-3.5 shadow-lg sm:right-auto sm:w-72"
                >
                  <div className="mb-3 flex items-center justify-between gap-1.5">
                    <button
                      type="button"
                      disabled={pickerYear <= MIN_YEAR}
                      onClick={() =>
                        setPickerYear((y) => Math.max(MIN_YEAR, y - 1))
                      }
                      aria-label="前一年"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-bg-page)] text-[var(--color-text-primary)] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <select
                      aria-label="選擇年份"
                      value={pickerYear}
                      onChange={(e) => setPickerYear(Number(e.target.value))}
                      className="tabular-nums h-9 flex-1 rounded-[8px] bg-[var(--color-bg-page)] px-2 text-center text-sm font-bold text-[var(--color-text-primary)] focus:outline-none"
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
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-bg-page)] text-[var(--color-text-primary)] disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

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
                          className={`tabular-nums flex min-h-[42px] flex-col items-center justify-center rounded-[8px] text-xs font-semibold transition ${
                            isCurrentSelected
                              ? 'bg-[var(--color-text-primary)] text-white'
                              : 'bg-[var(--color-bg-page)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]'
                          }`}
                        >
                          <span>{monthIdx + 1} 月</span>
                          <span className="mt-0.5 h-1.5">
                            {hasItems && (
                              <span className="block h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]" />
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
            <div className="grid grid-cols-7 pb-2 text-center">
              {WEEKDAY_HEADERS.map((label, idx) => (
                <div
                  key={label}
                  className={`text-[11px] font-semibold ${
                    idx === 0 || idx === 6
                      ? 'text-[var(--color-text-primary)]'
                      : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* 精簡無框月曆格：點擊日期選取並於下方顯示當日活動 */}
            <div className="grid grid-cols-7 gap-y-1">
              {calendarCells.map((cell) => {
                const isToday = cell.key === todayKey;
                const isSelected = cell.key === selectedDateKey;
                const markers = markersByDate.get(cell.key) ?? [];
                const holiday = showHolidays
                  ? getTaiwanHoliday(cell.key)
                  : null;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => {
                      setSelectedDateKey(cell.key);
                      if (!cell.inCurrentMonth) {
                        setViewYear(cell.date.getFullYear());
                        setViewMonth(cell.date.getMonth());
                      }
                    }}
                    aria-label={`${cell.key}${holiday ? ` ${holiday}` : ''}${
                      markers.length > 0 ? `，${markers.length} 筆行程` : ''
                    }`}
                    aria-pressed={isSelected}
                    className={`flex min-h-[52px] flex-col items-center justify-start rounded-[10px] py-1.5 transition sm:min-h-[58px] ${
                      isSelected
                        ? 'bg-[var(--color-text-primary)] text-white'
                        : isToday
                          ? 'bg-[var(--color-brand-soft)] text-[var(--color-brand-accessible)]'
                          : 'hover:bg-[var(--color-bg-page)]'
                    }`}
                  >
                    <span
                      className={`tabular-nums text-xs font-semibold leading-none sm:text-sm ${
                        isSelected
                          ? 'text-white'
                          : isToday
                            ? 'font-bold text-[var(--color-brand-accessible)]'
                            : holiday && cell.inCurrentMonth
                              ? 'text-[var(--status-danger)]'
                              : cell.inCurrentMonth
                                ? 'text-[var(--color-text-primary)]'
                                : 'text-neutral-300'
                      }`}
                    >
                      {cell.day}
                    </span>

                    {/* 精簡假日標示 */}
                    {holiday && (
                      <span
                        className={`mt-0.5 max-w-full truncate px-0.5 text-[9px] leading-tight ${
                          isSelected
                            ? 'text-neutral-300'
                            : cell.inCurrentMonth
                              ? 'text-[var(--status-danger)]'
                              : 'text-neutral-300'
                        }`}
                      >
                        {holiday}
                      </span>
                    )}

                    {/* 精簡活動彩色圓點（最多顯示 4 顆） */}
                    {markers.length > 0 && (
                      <div className="mt-auto flex items-center justify-center gap-1 pt-1">
                        {markers.slice(0, 4).map((m) => (
                          <span
                            key={m.id}
                            aria-hidden="true"
                            style={{
                              backgroundColor:
                                isSelected && m.kind !== 'deadline'
                                  ? '#FFFFFF'
                                  : m.color,
                            }}
                            className={`h-1.5 w-1.5 rounded-full ${
                              m.kind === 'deadline' ? 'ring-1 ring-white' : ''
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 精簡分類圖例 */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--color-border)] pt-3 text-[11px] text-[var(--color-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--cat-hiking-color)' }}
                />
                登山
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--cat-marathon-color)' }}
                />
                馬拉松
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--cat-hybrid-color)' }}
                />
                HYROX
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--cat-swimming-color)' }}
                />
                游泳
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--status-danger)' }}
                />
                報名／抽籤截止
              </span>
            </div>
          </div>

          {/* 選取日期的當日活動區塊 */}
          <section aria-label="當日活動" className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h3 className="tabular-nums text-sm font-bold text-[var(--color-text-primary)]">
                {formatDateOnly(selectedDateObj)}
                {showHolidays && getTaiwanHoliday(selectedDateKey) && (
                  <span className="ml-2 text-xs font-medium text-[var(--status-danger)]">
                    {getTaiwanHoliday(selectedDateKey)}
                  </span>
                )}
              </h3>
              <button
                type="button"
                onClick={() => onCreateOnDate(selectedDateKey)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] px-2.5 text-xs font-semibold text-[var(--color-brand-accessible)] transition hover:bg-[var(--color-brand-soft)]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.3} />
                <span>新增此日活動</span>
              </button>
            </div>

            {selectedDayActivities.length === 0 ? (
              <div className="rounded-[12px] bg-[var(--color-bg-card)] px-4 py-6 text-center text-xs text-[var(--color-text-secondary)]">
                這一天目前沒有排定活動。
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayActivities.map((act) => (
                  <EventCard
                    key={act.id}
                    activity={act}
                    currentUid={currentUid}
                    usersById={usersById}
                    rsvpBusy={busyRsvpId === act.id}
                    onOpenDetail={(item) => setModalActivityId(item.id)}
                    onSelectRsvp={onSelectRsvp}
                    onOpenDiscussion={onOpenDiscussion}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 活動詳情視窗 */}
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
