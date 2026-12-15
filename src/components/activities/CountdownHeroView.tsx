import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Flag } from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import { isPastActivity } from '../../lib/dateUtils';
import { isBaiyueActivity } from '../../lib/sportMeta';
import { CountdownCard } from '../ui/CountdownCard';
import { CompactEventRow } from '../ui/CompactEventRow';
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
      .filter(
        (a) =>
          !a.completed &&
          a.status !== 'cancelled' &&
          !isPastActivity(a.eventDate)
      )
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  }, [activities]);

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
      <div className="mx-auto max-w-[920px] px-4 py-8 sm:px-5">
        <EmptyState
          icon={Flag}
          title="目前沒有即將到來的挑戰"
          description="新增下一場馬拉松、百岳、HYROX 或游泳賽事，開始與夥伴一起倒數。"
          actionLabel="新增活動"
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
      {/* 1. 深色品牌主視覺倒數卡片（內容自適應高度） */}
      <CountdownCard
        activity={current}
        countdown={countdown}
        currentUid={currentUid}
        usersById={usersById}
        currentIndex={safeIndex}
        totalCount={upcomingActivities.length}
        rsvpBusy={busyRsvpId === current.id}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelectRsvp={onSelectRsvp}
        onOpenDetail={onOpenDetail}
        onOpenDiscussion={onOpenDiscussion}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      />

      {/* 2. 即將到來的挑戰清單（一覽近期多場活動） */}
      <section aria-label="即將到來的挑戰" className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
            即將到來的挑戰
          </h3>
          <span className="tabular-nums text-xs font-medium text-[var(--color-text-secondary)]">
            共 {upcomingActivities.length} 場
          </span>
        </div>

        <div className="space-y-2.5">
          {upcomingActivities.map((act, idx) => (
            <CompactEventRow
              key={act.id}
              activity={act}
              currentUid={currentUid}
              usersById={usersById}
              isActive={idx === safeIndex}
              onClick={() => {
                if (idx === safeIndex) {
                  onOpenDetail(act);
                } else {
                  setActiveIndex(idx);
                }
              }}
            />
          ))}
        </div>
      </section>

      {/* 3. 低調團隊累積成就列 */}
      {teamStats.totalCompleted > 0 && (
        <footer className="tabular-nums flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-[var(--color-bg-card)] px-4 py-3 text-xs text-[var(--color-text-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-text-primary)]">
            <Award className="h-4 w-4 shrink-0 text-[var(--color-brand)]" strokeWidth={2} />
            團隊已累積完賽 {teamStats.totalCompleted} 場
          </span>
          <span>
            百岳 {teamStats.baiyueCompleted} 座 · 馬拉松／HYROX{' '}
            {teamStats.raceCompleted} 場
          </span>
        </footer>
      )}
    </div>
  );
}
