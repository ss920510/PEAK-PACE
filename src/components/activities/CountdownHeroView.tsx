import { useMemo, useRef, useState } from 'react';
import { Timer } from 'lucide-react';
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
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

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

  const completedSummary = useMemo(() => {
    const completed = activities.filter((a) => a.completed);
    const baiyueSet = new Set<string>();
    for (const act of completed) {
      if (isBaiyueActivity(act)) {
        baiyueSet.add(act.peakInfo?.name || act.id);
      }
    }
    return {
      totalCompleted: completed.length,
      baiyueCompleted: baiyueSet.size,
    };
  }, [activities]);

  const safeIndex =
    upcomingActivities.length > 0
      ? Math.min(activeIndex, upcomingActivities.length - 1)
      : 0;
  const current = upcomingActivities[safeIndex] ?? null;

  if (!current) {
    return (
      <div className="mx-auto flex w-full max-w-[920px] flex-1 items-center justify-center px-4 py-8 sm:px-5">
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

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!hasMultiple) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!hasMultiple || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx > 0) handlePrev();
      else handleNext();
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
  };

  return (
    <div className="flex w-full flex-1 flex-col lg:mx-auto lg:max-w-[920px] lg:px-8 lg:py-6">
      <CountdownCard
        activity={current}
        currentUid={currentUid}
        usersById={usersById}
        rsvpBusy={busyRsvpId === current.id}
        currentIndex={safeIndex}
        totalCount={upcomingActivities.length}
        completedSummary={completedSummary}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelectRsvp={onSelectRsvp}
        onOpenDetail={onOpenDetail}
        onOpenDiscussion={onOpenDiscussion}
        onViewCompletedHistory={onViewCompletedHistory}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      />
    </div>
  );
}
