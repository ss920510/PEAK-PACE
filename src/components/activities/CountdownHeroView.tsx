import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  Mountain,
  Plus,
} from 'lucide-react';
import {
  SPORT_CATEGORIES,
  getActivityCategoryDisplayName,
  type Activity,
  type RsvpStatus,
  type UserProfile,
} from '../../types/models';
import { formatPeakBadge } from '../../data/taiwanPeaks';
import {
  formatActivityDateRange,
  formatDateOnly,
  getDeadlineCountdown,
  isPastActivity,
} from '../../lib/dateUtils';
import { CATEGORY_ICON_MAP } from './CategoryFilter';
import { RsvpSelector } from './RsvpSelector';
import { UserAvatar } from '../profile/UserAvatar';

interface CountdownHeroViewProps {
  activities: Activity[];
  currentUid: string;
  usersById: Record<string, UserProfile>;
  busyRsvpId: string | null;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDetail: (activity: Activity) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onOpenCreateActivity: () => void;
}

function computeCountdownParts(targetDate: Date, nowMs: number) {
  const diffMs = Math.max(0, targetDate.getTime() - nowMs);
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes, isStarted: diffMs <= 0 };
}

export function CountdownHeroView({
  activities,
  currentUid,
  usersById,
  busyRsvpId,
  onSelectRsvp,
  onOpenDetail,
  onOpenDiscussion,
  onOpenCreateActivity,
}: CountdownHeroViewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const upcomingActivities = useMemo(() => {
    return activities
      .filter((a) => !a.completed && !isPastActivity(a.eventDate))
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  }, [activities]);

  const teamStats = useMemo(() => {
    const completed = activities.filter((a) => a.completed);
    const baiyueSet = new Set<string>();
    let raceCount = 0;
    for (const act of completed) {
      if (act.category === 'hiking' && act.peakInfo?.group === 'baiyue') {
        baiyueSet.add(act.peakInfo.name || act.id);
      }
      if (act.category === 'marathon' || act.category === 'harco') {
        raceCount += 1;
      }
    }
    return {
      totalCompleted: completed.length,
      baiyueCompleted: baiyueSet.size,
      raceCompleted: raceCount,
    };
  }, [activities]);

  const safeIndex =
    upcomingActivities.length > 0
      ? Math.min(activeIndex, upcomingActivities.length - 1)
      : 0;
  const current = upcomingActivities[safeIndex] ?? null;

  if (!current) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 text-center">
        <div className="w-full max-w-sm rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
          <p className="text-base font-bold text-[var(--text-primary)]">
            目前沒有即將到來的挑戰
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            新增下一場馬拉松、百岳或 HYROX 賽事，開始全員一起倒數。
          </p>
          <button
            type="button"
            onClick={onOpenCreateActivity}
            className="mt-4 inline-flex min-h-[42px] items-center gap-1.5 rounded-[8px] bg-[var(--accent-track)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-track-hover)]"
          >
            <Plus className="h-4 w-4" />
            新增活動
          </button>
        </div>
      </div>
    );
  }

  const countdown = computeCountdownParts(current.eventDate, nowMs);
  const catMeta = SPORT_CATEGORIES[current.category];
  const CategoryIcon = CATEGORY_ICON_MAP[current.category];
  const displayCategory = getActivityCategoryDisplayName(
    current.category,
    current.customSportName
  );
  const deadlineInfo = current.registrationDeadline
    ? getDeadlineCountdown(current.registrationDeadline)
    : null;

  const goingUids = Object.entries(current.rsvps)
    .filter(([, entry]) => entry.status === 'going')
    .map(([uid]) => uid);

  const rsvpCounts: Record<RsvpStatus, number> = {
    going: 0,
    maybe: 0,
    not_going: 0,
  };
  for (const entry of Object.values(current.rsvps)) {
    if (entry.status in rsvpCounts) {
      rsvpCounts[entry.status] += 1;
    }
  }

  const myStatus = current.rsvps[currentUid]?.status;
  const hasMultiple = upcomingActivities.length > 1;

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev <= 0 ? upcomingActivities.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev >= upcomingActivities.length - 1 ? 0 : prev + 1
    );
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple || touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX === 'number') {
      const deltaX = endX - touchStartXRef.current;
      if (Math.abs(deltaX) >= 48) {
        if (deltaX > 0) {
          handlePrev();
        } else {
          handleNext();
        }
      }
    }
    touchStartXRef.current = null;
  };

  return (
    <div className="flex h-full min-h-0 flex-col justify-between px-3.5 py-3 md:px-6 lg:px-8 lg:py-6">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[920px] flex-col justify-between gap-2.5">
        {/* 主滿版倒數卡片（類 IG 限時動態：頂部進度條 ＋ 左右整側滿版點擊區） */}
        <section
          aria-label="下一場挑戰即時倒數"
          className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[8px] border border-[var(--border-subtle)] border-l-4 border-l-[var(--accent-track)] bg-[var(--bg-card)]"
        >
          {/* 頂部限時動態分段條 */}
          {hasMultiple && (
            <div className="flex gap-1.5 px-4 pt-3 sm:px-6 sm:pt-4">
              {upcomingActivities.map((act, idx) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`切換至第 ${idx + 1} 場：${act.title}`}
                  className="group flex-1 py-1.5"
                >
                  <span
                    className={`block h-[3px] w-full rounded-full transition-colors ${
                      idx === safeIndex
                        ? 'bg-[var(--accent-track)]'
                        : idx < safeIndex
                          ? 'bg-[var(--text-primary)]/40 group-hover:bg-[var(--text-primary)]/70'
                          : 'bg-[#E5E7EB] group-hover:bg-[#D4D4D8]'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}

          {/* 上半部互動舞台：左右整側為滿高點擊切換區，中央為倒數與詳情區 */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`relative flex flex-1 flex-col justify-between px-4 pb-3 sm:px-6 sm:pb-4 ${
              hasMultiple ? 'pt-1.5' : 'pt-4 sm:pt-6'
            }`}
          >
            {/* 左側滿高點擊區（類 IG 限時動態，整側可點） */}
            {hasMultiple && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="上一場挑戰"
                className="group absolute inset-y-0 left-0 z-10 flex w-[28%] items-center justify-start pl-1.5 text-transparent transition-colors hover:bg-[#18181B]/[0.025] active:bg-[#18181B]/[0.05] sm:w-[24%] sm:pl-2.5"
              >
                <ChevronLeft
                  className="h-5 w-5 text-[#D4D4D8] transition-colors group-hover:text-[var(--text-primary)]"
                  strokeWidth={2}
                />
              </button>
            )}

            {/* 右側滿高點擊區（類 IG 限時動態，整側可點） */}
            {hasMultiple && (
              <button
                type="button"
                onClick={handleNext}
                aria-label="下一場挑戰"
                className="group absolute inset-y-0 right-0 z-10 flex w-[28%] items-center justify-end pr-1.5 text-transparent transition-colors hover:bg-[#18181B]/[0.025] active:bg-[#18181B]/[0.05] sm:w-[24%] sm:pr-2.5"
              >
                <ChevronRight
                  className="h-5 w-5 text-[#D4D4D8] transition-colors group-hover:text-[var(--text-primary)]"
                  strokeWidth={2}
                />
              </button>
            )}

            {/* 頂部：場次序號 ＋ 分類標籤 */}
            <div className="pointer-events-none relative z-0 flex flex-wrap items-center gap-1.5">
              <span className="tabular-nums text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                NEXT UP · {safeIndex + 1}/{upcomingActivities.length}
              </span>
              <span
                style={{
                  backgroundColor: catMeta.bgVar,
                  color: catMeta.textVar,
                }}
                className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-semibold"
              >
                <CategoryIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                <span>{displayCategory}</span>
              </span>
              {current.category === 'hiking' && current.peakInfo && (
                <span
                  style={{
                    backgroundColor: 'var(--cat-hiking-bg)',
                    color: 'var(--cat-hiking-text)',
                  }}
                  className="tabular-nums hidden items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-medium sm:inline-flex"
                >
                  <Mountain className="h-3 w-3 shrink-0" strokeWidth={1.9} />
                  <span>{formatPeakBadge(current.peakInfo)}</span>
                </span>
              )}
            </div>

            {/* 中央核心：點擊倒數與活動日期直接開啟活動詳細資料視窗 */}
            <div className="my-auto flex justify-center py-3 sm:py-5">
              <button
                type="button"
                onClick={() => onOpenDetail(current)}
                aria-label={`查看 ${current.title} 詳細資料`}
                className="relative z-20 inline-flex max-w-full flex-col items-center rounded-[8px] px-3 py-3 text-center transition hover:bg-[var(--bg-page)]/80 sm:px-5 sm:py-4"
              >
                <div className="tabular-nums flex items-baseline justify-center gap-2.5 sm:gap-5">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-bold leading-none tracking-tight text-[var(--accent-track)] sm:text-7xl">
                      {countdown.days}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text-secondary)] sm:text-base">
                      天
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold leading-none tracking-tight text-[var(--text-primary)] sm:text-5xl">
                      {String(countdown.hours).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-secondary)] sm:text-sm">
                      時
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold leading-none tracking-tight text-[var(--text-primary)] sm:text-5xl">
                      {String(countdown.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-secondary)] sm:text-sm">
                      分
                    </span>
                  </div>
                </div>

                {/* 活動名稱 */}
                <h2 className="mt-3 line-clamp-2 text-lg font-bold leading-snug text-[var(--text-primary)] sm:mt-4 sm:text-2xl">
                  {current.title}
                </h2>

                {/* 日期與地點 */}
                <div className="tabular-nums mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                    {formatActivityDateRange(
                      current.eventDate,
                      current.endDate,
                      true
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="max-w-[180px] truncate">{current.location}</span>
                  </span>
                </div>

                {/* 報名／抽籤截止提醒（若有） */}
                {current.registrationDeadline &&
                  deadlineInfo &&
                  !deadlineInfo.isExpired && (
                    <div className="mt-2.5 flex justify-center">
                      <span
                        className={`tabular-nums inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs font-semibold ${
                          deadlineInfo.isUrgent
                            ? 'border-red-200 bg-red-50 text-[var(--alert-deadline)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        報名／抽籤截止：{formatDateOnly(current.registrationDeadline)}
                        （{deadlineInfo.label}）
                      </span>
                    </div>
                  )}

                <p className="mt-2.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  點擊倒數查看詳情 · 點左右兩側切換場次
                </p>
              </button>
            </div>
          </div>

          {/* 底部區塊：兄弟頭貼 ＋ 狀態快捷切換 ＋ 進入討論 */}
          <div className="space-y-3 border-t border-[var(--border-subtle)] px-4 pb-4 pt-3.5 sm:px-6 sm:pb-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {goingUids.length > 0 && (
                  <div className="flex -space-x-2">
                    {goingUids.slice(0, 6).map((uid) => (
                      <UserAvatar
                        key={uid}
                        user={usersById[uid]}
                        size="sm"
                        className="ring-2 ring-white"
                      />
                    ))}
                    {goingUids.length > 6 && (
                      <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[11px] font-bold text-[var(--text-primary)] ring-2 ring-white">
                        +{goingUids.length - 6}
                      </span>
                    )}
                  </div>
                )}
                <span className="tabular-nums whitespace-nowrap text-xs font-semibold text-[var(--text-primary)]">
                  已有{' '}
                  <span className="text-[var(--accent-track)]">
                    {goingUids.length}
                  </span>{' '}
                  人準備開衝
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenDiscussion(current)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#D4D4D8] hover:bg-[var(--bg-page)]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>進入討論</span>
              </button>
            </div>

            <RsvpSelector
              currentStatus={myStatus}
              disabled={busyRsvpId === current.id}
              counts={rsvpCounts}
              onSelect={(status) => onSelectRsvp(current.id, status)}
            />
          </div>
        </section>

        {/* 底部角落低調團隊累積成就列 */}
        <footer className="tabular-nums flex shrink-0 items-center justify-between gap-2 px-1 text-[11px] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Award className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            團隊已完賽 {teamStats.totalCompleted} 場
          </span>
          <span className="truncate">
            百岳 {teamStats.baiyueCompleted} 座 · 馬拉松/HYROX{' '}
            {teamStats.raceCompleted} 場
          </span>
        </footer>
      </div>
    </div>
  );
}
