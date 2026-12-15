import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Timer } from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import { isPastActivity } from '../../lib/dateUtils';
import { CountdownCard } from '../ui/CountdownCard';
import { CompactEventRow } from '../ui/CompactEventRow';
import { EmptyState } from '../ui/EmptyState';
import { TeamStatsBar } from './TeamStatsBar';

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

  const safeIndex =
    upcomingActivities.length > 0
      ? Math.min(activeIndex, upcomingActivities.length - 1)
      : 0;
  const current = upcomingActivities[safeIndex] ?? null;

  // 下方僅顯示其餘即將到來的挑戰，避免與 Hero 卡片重複並確保筆數完全一致
  const otherUpcoming = useMemo(() => {
    if (!current) return [];
    return upcomingActivities.filter((act) => act.id !== current.id);
  }, [upcomingActivities, current]);

  if (!current) {
    return (
      <div className="mx-auto max-w-[920px] space-y-5 px-4 py-6 sm:px-5">
        <EmptyState
          icon={Timer}
          title="目前沒有即將到來的挑戰"
          description="新增下一場馬拉松、百岳、HYROX 或游泳賽事，開始與夥伴一起倒數。"
          actionLabel="新增活動"
          onAction={onOpenCreateActivity}
        />
        <TeamStatsBar activities={activities} />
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
    <div className="mx-auto max-w-[920px] space-y-5 px-4 py-4 sm:px-5 lg:px-8 lg:py-6">
      {/* 1. 標題列：下一場挑戰 ＋ 明確切換器 */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-bold tracking-tight text-[var(--color-text-primary)]">
            下一場挑戰
          </h1>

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
      </div>

      {/* 2. 其餘即將到來的挑戰（不重複 Hero 活動，筆數與實際呈現完全一致） */}
      {otherUpcoming.length > 0 && (
        <section aria-label="其他即將到來的挑戰" className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
              即將到來的挑戰
            </h2>
            <span className="tabular-nums text-xs font-medium text-[var(--color-text-secondary)]">
              共 {otherUpcoming.length} 場
            </span>
          </div>

          <div className="divide-y divide-[var(--color-border)] overflow-hidden rounded-[12px] bg-[var(--color-bg-card)]">
            {otherUpcoming.map((act) => {
              const targetIdx = upcomingActivities.findIndex(
                (item) => item.id === act.id
              );
              return (
                <CompactEventRow
                  key={act.id}
                  activity={act}
                  currentUid={currentUid}
                  usersById={usersById}
                  onClick={() => {
                    if (targetIdx >= 0) {
                      setActiveIndex(targetIdx);
                    }
                  }}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* 3. 團隊累積戰績（保留原有 TeamStatsBar 並精修呈現） */}
      <TeamStatsBar activities={activities} />
    </div>
  );
}
