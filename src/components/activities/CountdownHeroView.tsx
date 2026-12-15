import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Timer,
} from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import { isPastActivity } from '../../lib/dateUtils';
import { isBaiyueActivity } from '../../lib/sportMeta';
import { CountdownCard } from '../ui/CountdownCard';
import { EmptyState } from '../ui/EmptyState';

interface CountdownHeroViewProps {
  activities: Activity[];
  currentUid: string;
  usersById: Record<string, UserProfile>;
  busyRsvpId: string | null;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDetail: (activity: Activity) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onOpenCreateActivity: () => void;
  onViewCompletedHistory: () => void;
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
  onViewCompletedHistory,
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

  // 保留已完成活動數量精簡文字摘要（不放大型回憶卡片或統計儀表板）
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
      <div className="mx-auto max-w-[920px] space-y-5 px-4 py-6 sm:px-5">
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
    <div className="mx-auto flex min-h-full max-w-[920px] flex-col justify-between gap-5 px-4 py-4 sm:px-5 lg:px-8 lg:py-6">
      {/* One Screen, One Purpose：全屏視覺焦點鎖定「距離我們下一次一起出發，還有多久？」 */}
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
            <div className="flex shrink-0 items-center gap-0.5 rounded-[10px] bg-[var(--color-bg-card)] p-0.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="上一場挑戰"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-page)]"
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-page)]"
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
      </div>

      {/* 精簡歷史紀錄入口：僅保留已完成數量的輕量文字摘要，不與倒數主視覺競爭 */}
      {teamStats.totalCompleted > 0 && (
        <button
          type="button"
          onClick={onViewCompletedHistory}
          className="group flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[12px] bg-[var(--color-bg-card)] px-4 py-3 text-left transition hover:bg-neutral-50"
        >
          <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
            <Award
              className="h-4 w-4 shrink-0 text-[var(--color-brand)]"
              strokeWidth={2}
            />
            <span className="tabular-nums truncate">
              已共同完成{' '}
              <strong className="font-bold text-[var(--color-text-primary)]">
                {teamStats.totalCompleted}
              </strong>{' '}
              場挑戰
              {teamStats.baiyueCompleted > 0
                ? ` · 百岳 ${teamStats.baiyueCompleted} 座`
                : ''}
            </span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-[var(--color-text-primary)]">
            <span>完成紀錄</span>
            <ChevronRight
              className="h-4 w-4 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--color-text-primary)]"
              strokeWidth={2}
            />
          </span>
        </button>
      )}
    </div>
  );
}
