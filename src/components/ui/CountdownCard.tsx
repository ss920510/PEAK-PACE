import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  Mountain,
} from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import { formatPeakBadge } from '../../data/taiwanPeaks';
import {
  formatActivityDateRange,
  formatDateOnly,
  getDeadlineCountdown,
} from '../../lib/dateUtils';
import { getActivityLifecycleStatus } from '../../lib/sportMeta';
import { EventCategoryLabel } from './EventCategoryLabel';
import { ParticipantAvatarGroup } from './ParticipantAvatarGroup';
import { ParticipationStatus } from './ParticipationStatus';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  isStarted: boolean;
}

interface CountdownCardProps {
  activity: Activity;
  countdown: CountdownParts;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  currentIndex: number;
  totalCount: number;
  rsvpBusy: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDetail: (activity: Activity) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onTouchStart?: (e: React.TouchEvent<HTMLDivElement>) => void;
  onTouchEnd?: (e: React.TouchEvent<HTMLDivElement>) => void;
}

export function CountdownCard({
  activity,
  countdown,
  currentUid,
  usersById,
  currentIndex,
  totalCount,
  rsvpBusy,
  onPrev,
  onNext,
  onSelectRsvp,
  onOpenDetail,
  onOpenDiscussion,
  onTouchStart,
  onTouchEnd,
}: CountdownCardProps) {
  const myStatus = activity.rsvps[currentUid]?.status;
  const hasMultiple = totalCount > 1;
  const lifecycle = getActivityLifecycleStatus(activity);

  const rsvpCounts: Record<RsvpStatus, number> = {
    going: 0,
    maybe: 0,
    not_going: 0,
  };
  for (const entry of Object.values(activity.rsvps)) {
    if (entry.status in rsvpCounts) {
      rsvpCounts[entry.status] += 1;
    }
  }

  const deadlineInfo = activity.registrationDeadline
    ? getDeadlineCountdown(activity.registrationDeadline)
    : null;
  const isLottery = /抽籤|抽選/i.test(activity.description);

  const goingCount = rsvpCounts.going;

  return (
    <section
      aria-label="主要挑戰倒數"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="overflow-hidden rounded-[16px] bg-[var(--color-bg-dark)] text-white"
    >
      <div className="p-4 sm:p-6">
        {/* 頂部：分類標籤 ＋ 明確的活動切換控制 */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <EventCategoryLabel
              category={activity.category}
              customSportName={activity.customSportName}
              title={activity.title}
              variant="dark"
            />
            {activity.category === 'hiking' && activity.peakInfo && (
              <span className="inline-flex items-center gap-1 rounded-[6px] bg-white/10 px-2 py-1 text-[11px] font-medium text-neutral-200">
                <Mountain className="h-3 w-3 shrink-0 text-emerald-400" strokeWidth={2} />
                <span className="truncate">{formatPeakBadge(activity.peakInfo)}</span>
              </span>
            )}
            {lifecycle.kind === 'tentative' && (
              <span className="rounded-[6px] bg-white/10 px-2 py-1 text-[11px] font-medium text-neutral-300">
                日期暫定
              </span>
            )}
          </div>

          {hasMultiple && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onPrev}
                aria-label="上一場挑戰"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-white/10 text-white transition hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
              </button>
              <span className="tabular-nums min-w-[38px] text-center text-xs font-semibold text-neutral-300">
                {currentIndex + 1} / {totalCount}
              </span>
              <button
                type="button"
                onClick={onNext}
                aria-label="下一場挑戰"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-white/10 text-white transition hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>

        {/* 活動名稱與完整日期時間地點（點擊可查看完整詳情） */}
        <button
          type="button"
          onClick={() => onOpenDetail(activity)}
          aria-label={`查看 ${activity.title} 詳細資料`}
          className="group mt-4 block w-full text-left"
        >
          <h2 className="text-2xl font-bold leading-tight tracking-tight text-white transition group-hover:text-neutral-200 sm:text-3xl">
            {activity.title}
          </h2>

          <div className="tabular-nums mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-neutral-300 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]" strokeWidth={2} />
              <span>
                {formatActivityDateRange(activity.eventDate, activity.endDate, true)}
              </span>
            </span>
            {activity.location && (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]" strokeWidth={2} />
                <span className="truncate">{activity.location}</span>
              </span>
            )}
          </div>
        </button>

        {/* 整齊等寬三欄倒數（Barlow Condensed + tabular-nums） */}
        <div
          onClick={() => onOpenDetail(activity)}
          className="mt-5 grid cursor-pointer grid-cols-3 divide-x divide-white/10 rounded-[12px] bg-white/[0.06] py-3.5 sm:py-4"
        >
          <div className="flex flex-col items-center justify-center px-2">
            <span className="font-display text-[44px] font-bold leading-none tracking-tight text-[var(--color-brand)] sm:text-[56px]">
              {countdown.days}
            </span>
            <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
              DAYS 天
            </span>
          </div>

          <div className="flex flex-col items-center justify-center px-2">
            <span className="font-display text-[44px] font-bold leading-none tracking-tight text-white sm:text-[56px]">
              {String(countdown.hours).padStart(2, '0')}
            </span>
            <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
              HOURS 時
            </span>
          </div>

          <div className="flex flex-col items-center justify-center px-2">
            <span className="font-display text-[44px] font-bold leading-none tracking-tight text-white sm:text-[56px]">
              {String(countdown.minutes).padStart(2, '0')}
            </span>
            <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
              MINS 分
            </span>
          </div>
        </div>

        {/* 報名／抽籤截止提醒（若存在） */}
        {activity.registrationDeadline &&
          deadlineInfo &&
          !deadlineInfo.isExpired && (
            <div className="tabular-nums mt-3 inline-flex items-center gap-1.5 rounded-[8px] bg-white/10 px-2.5 py-1.5 text-xs font-medium text-amber-300">
              <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>
                {isLottery ? '抽籤截止' : '報名截止'}{' '}
                {formatDateOnly(activity.registrationDeadline)}（
                {deadlineInfo.label}）
              </span>
            </div>
          )}

        {/* 底部：參與者頭像同行資訊 ＋ 精簡參與意願按鈕 ＋ 討論入口 */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <ParticipantAvatarGroup
            rsvps={activity.rsvps}
            usersById={usersById}
            maxVisible={5}
            surface="dark"
            summaryText={
              goingCount > 0 ? `${goingCount} 位夥伴開衝` : '搶先表態開團'
            }
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenDiscussion(activity)}
              aria-label={`進入 ${activity.title} 討論串`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>討論</span>
            </button>

            <ParticipationStatus
              currentStatus={myStatus}
              disabled={rsvpBusy}
              counts={rsvpCounts}
              mode="compact"
              surface="dark"
              onSelect={(status) => onSelectRsvp(activity.id, status)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
