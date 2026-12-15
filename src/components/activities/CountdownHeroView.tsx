import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Timer,
} from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import { formatDateOnly, isPastActivity } from '../../lib/dateUtils';
import { getSportVisualMeta, isBaiyueActivity } from '../../lib/sportMeta';
import { CountdownCard } from '../ui/CountdownCard';
import { EmptyState } from '../ui/EmptyState';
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

  // 嚴格排除已完成、已取消、日期已過之活動
  const upcomingActivities = useMemo(() => {
    return activities
      .filter(
        (a) =>
          !a.completed &&
          a.status !== 'cancelled' &&
          !isPastActivity(a.eventDate)
      )
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  }, [activities]);

  // 最近共同完成的挑戰（作為首頁下方的「共同回憶」區域，不重複活動清單）
  const recentMemories = useMemo(() => {
    return activities
      .filter((a) => a.completed)
      .sort(
        (a, b) =>
          (b.completedAt ?? b.eventDate).getTime() -
          (a.completedAt ?? a.eventDate).getTime()
      )
      .slice(0, 2);
  }, [activities]);

  // 保留團隊累積統計資料，以低調溫暖的一行呈現在共同回憶下方，不成為 Dashboard 主視覺
  const teamStats = useMemo(() => {
    const completed = activities.filter((a) => a.completed);
    const baiyueSet = new Set<string>();
    let raceCount = 0;
    for (const act of completed) {
      if (isBaiyueActivity(act)) {
        baiyueSet.add(act.peakInfo?.name || act.id);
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
      <div className="mx-auto max-w-[920px] space-y-6 px-4 py-6 sm:px-5">
        <EmptyState
          icon={Timer}
          title="下一站要去哪裡？"
          description="約朋友新增一場百岳、馬拉松、HYROX 或游泳挑戰，開始一起倒數。"
          actionLabel="發起下一場挑戰"
          onAction={onOpenCreateActivity}
        />
      </div>
    );
  }

  const countdown = computeCountdownParts(current.eventDate, nowMs);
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
    <div className="mx-auto max-w-[920px] space-y-6 px-4 py-4 sm:px-5 lg:px-8 lg:py-6">
      {/* 1. 共同期待主舞台：標題 ＋ 輪播切換 ＋ 沉浸式 Hero Card */}
      <div className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-[var(--color-text-primary)]">
              下一場挑戰
            </h1>
            <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
              那些我們約好一起完成的挑戰
            </p>
          </div>

          {hasMultiple && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="上一場挑戰"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-subtle)]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
              </button>
              <span className="tabular-nums min-w-[36px] text-center text-xs font-semibold text-[var(--color-text-secondary)]">
                {safeIndex + 1} / {upcomingActivities.length}
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label="下一場挑戰"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-subtle)]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>

        <CountdownCard
          activity={current}
          countdown={countdown}
          currentUid={currentUid}
          usersById={usersById}
          rsvpBusy={busyRsvpId === current.id}
          onSelectRsvp={onSelectRsvp}
          onOpenDetail={onOpenDetail}
          onOpenDiscussion={onOpenDiscussion}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        />

        {/* 輪播指示點：明確呈現可左右滑動或點擊切換多場期待中的挑戰 */}
        {hasMultiple && (
          <div
            role="tablist"
            aria-label="切換即將到來的挑戰"
            className="flex items-center justify-center gap-1.5 pt-0.5"
          >
            {upcomingActivities.map((act, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={act.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`切換至 ${act.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className="flex h-6 items-center justify-center px-0.5"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      isSelected
                        ? 'w-6 bg-[var(--color-brand)]'
                        : 'w-1.5 bg-neutral-300 hover:bg-neutral-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. 共同回憶區域（取代重複的活動清單與制式統計儀表板） */}
      <section aria-label="最近共同回憶" className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-text-primary)]">
            <Sparkles
              className="h-4 w-4 text-[var(--color-brand)]"
              strokeWidth={2}
            />
            <span>最近共同回憶</span>
          </h2>
          {teamStats.totalCompleted > 0 && (
            <span className="tabular-nums text-xs text-[var(--color-text-secondary)]">
              已一起完成 {teamStats.totalCompleted} 場
            </span>
          )}
        </div>

        {recentMemories.length === 0 ? (
          <div className="rounded-[12px] bg-[var(--color-bg-card)] px-4 py-5 text-center text-xs text-[var(--color-text-secondary)]">
            完成第一場挑戰後，這裡會收藏你們一起走過的共同回憶。
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentMemories.map((act) => {
              const sport = getSportVisualMeta(
                act.category,
                act.customSportName,
                act.title
              );
              const finishers = Object.entries(act.rsvps)
                .filter(([, entry]) => entry.status === 'going')
                .map(([uid]) => uid);

              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onOpenDetail(act)}
                  className="group flex w-full items-center justify-between gap-3 rounded-[12px] bg-[var(--color-bg-card)] px-4 py-3.5 text-left transition hover:bg-neutral-50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: sport.textColor }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: sport.accentColor }}
                        />
                        {sport.label}
                      </span>
                      <span className="tabular-nums text-[var(--color-text-secondary)]">
                        {formatDateOnly(act.completedAt ?? act.eventDate)}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-[15px] font-bold text-[var(--color-text-primary)]">
                      {act.title}
                    </p>

                    {act.completionNote && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--status-success)]">
                        <Award className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{act.completionNote}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {finishers.length > 0 && (
                      <div className="flex -space-x-1.5">
                        {finishers.slice(0, 3).map((uid) => (
                          <UserAvatar
                            key={uid}
                            user={usersById[uid]}
                            size="xs"
                            className="ring-2 ring-white"
                          />
                        ))}
                      </div>
                    )}
                    <ChevronRight
                      className="h-4 w-4 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--color-text-primary)]"
                      strokeWidth={2}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 低調保留既有團隊統計資料，作為陪伴里程碑註腳而非儀表板 */}
        {teamStats.totalCompleted > 0 && (
          <p className="tabular-nums px-1 text-[11px] text-[var(--color-text-secondary)]">
            共同足跡：累積完賽 {teamStats.totalCompleted} 場
            {teamStats.baiyueCompleted > 0
              ? ` · 百岳 ${teamStats.baiyueCompleted} 座`
              : ''}
            {teamStats.raceCompleted > 0
              ? ` · 賽事 ${teamStats.raceCompleted} 場`
              : ''}
          </p>
        )}
      </section>
    </div>
  );
}
