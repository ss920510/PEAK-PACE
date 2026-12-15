import {
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
} from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import {
  formatActivityDateRange,
  formatDateOnly,
  getDeadlineCountdown,
  isMultiDayEvent,
} from '../../lib/dateUtils';
import {
  getActivityLifecycleStatus,
  getSportVisualMeta,
  isActivityRsvpLocked,
  isBaiyueActivity,
} from '../../lib/sportMeta';
import { EventCategoryLabel } from './EventCategoryLabel';
import { ParticipantAvatarGroup } from './ParticipantAvatarGroup';
import { ParticipationStatus } from './ParticipationStatus';

interface EventCardProps {
  activity: Activity;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  rsvpBusy?: boolean;
  onOpenDetail: (activity: Activity) => void;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDiscussion?: (activity: Activity) => void;
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function formatTimeOnly(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function EventCard({
  activity,
  currentUid,
  usersById,
  rsvpBusy = false,
  onOpenDetail,
  onSelectRsvp,
  onOpenDiscussion,
}: EventCardProps) {
  const sport = getSportVisualMeta(
    activity.category,
    activity.customSportName,
    activity.title
  );
  const lifecycle = getActivityLifecycleStatus(activity);
  const myStatus = activity.rsvps[currentUid]?.status;
  const deadlineInfo = activity.registrationDeadline
    ? getDeadlineCountdown(activity.registrationDeadline)
    : null;
  const isMultiDay = isMultiDayEvent(activity.eventDate, activity.endDate);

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

  const dayNum = String(activity.eventDate.getDate()).padStart(2, '0');
  const weekday = WEEKDAYS[activity.eventDate.getDay()];

  const lifecycleClass =
    lifecycle.tone === 'success'
      ? 'text-[var(--status-success)]'
      : lifecycle.tone === 'danger'
        ? 'text-[var(--status-danger)]'
        : lifecycle.tone === 'warning'
          ? 'text-[var(--status-warning)]'
          : 'text-[var(--color-text-secondary)]';

  return (
    <article
      onClick={() => onOpenDetail(activity)}
      className={`group cursor-pointer rounded-[12px] bg-[var(--color-bg-card)] p-3.5 transition hover:bg-neutral-50/90 ${
        activity.completed ? 'opacity-90' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 左側：精簡日期方塊與運動分類色條 */}
        <div className="relative flex w-11 shrink-0 flex-col items-center rounded-[8px] bg-[var(--color-bg-page)] py-1.5">
          <span
            aria-hidden="true"
            className="absolute inset-x-1.5 top-0 h-[3px] rounded-b-full"
            style={{
              backgroundColor: activity.completed
                ? '#9CA3AF'
                : sport.accentColor,
            }}
          />
          <span className="font-display mt-0.5 text-[22px] font-bold leading-none text-[var(--color-text-primary)]">
            {dayNum}
          </span>
          <span className="mt-0.5 text-[10px] font-medium text-[var(--color-text-secondary)]">
            週{weekday}
          </span>
        </div>

        {/* 右側主資訊 */}
        <div className="min-w-0 flex-1">
          {/* 第一列：運動分類 ＋ 活動狀態 ＋ 詳情點擊暗示 */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <EventCategoryLabel
                category={activity.category}
                customSportName={activity.customSportName}
                title={activity.title}
                variant="dot"
              />
              {isBaiyueActivity(activity) && (
                <span className="text-[11px] font-semibold text-[var(--cat-hiking-text)]">
                  · 百岳
                </span>
              )}
              {(lifecycle.kind !== 'confirmed' || activity.completed) && (
                <span
                  className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${lifecycleClass}`}
                >
                  <span>·</span>
                  {activity.completed && (
                    <CheckCircle2 className="h-3 w-3" strokeWidth={2.2} />
                  )}
                  <span>{lifecycle.label}</span>
                </span>
              )}
            </div>

            <ChevronRight
              className="h-4 w-4 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--color-text-primary)]"
              strokeWidth={2}
            />
          </div>

          {/* 活動名稱 */}
          <h3 className="mt-0.5 break-words text-[15px] font-bold leading-snug text-[var(--color-text-primary)]">
            {activity.title}
          </h3>

          {/* 精簡時間／跨日區間與地點（不與左側日期方塊重複） */}
          <div className="tabular-nums mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 shrink-0" strokeWidth={1.9} />
              <span>
                {isMultiDay
                  ? formatActivityDateRange(
                      activity.eventDate,
                      activity.endDate,
                      false
                    )
                  : formatTimeOnly(activity.eventDate)}
              </span>
            </span>

            {activity.location && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.9} />
                <span className="break-words">{activity.location}</span>
              </span>
            )}
          </div>

          {/* 報名截止提醒（誠實標示為報名截止） */}
          {!activity.completed &&
            activity.registrationDeadline &&
            deadlineInfo &&
            !deadlineInfo.isExpired && (
              <div
                className={`tabular-nums mt-1.5 inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11px] font-semibold ${
                  deadlineInfo.isUrgent
                    ? 'bg-[var(--status-danger-bg)] text-[var(--status-danger)]'
                    : 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]'
                }`}
              >
                <Clock className="h-3 w-3 shrink-0" strokeWidth={2.1} />
                <span>
                  報名截止 {formatDateOnly(activity.registrationDeadline)}（
                  {deadlineInfo.label}）
                </span>
              </div>
            )}

          {/* 精簡底部操作列：參與者 ＋ 討論 ＋ 統一低權重參與狀態 */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2">
            <ParticipantAvatarGroup
              rsvps={activity.rsvps}
              usersById={usersById}
              maxVisible={4}
            />

            <div className="flex items-center gap-1">
              {onOpenDiscussion && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDiscussion(activity);
                  }}
                  aria-label={`進入 ${activity.title} 討論串`}
                  className="inline-flex h-[40px] items-center gap-1 rounded-[8px] px-2.5 text-xs font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
                >
                  <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>討論</span>
                </button>
              )}

              {!isActivityRsvpLocked(activity) && (
                <ParticipationStatus
                  currentStatus={myStatus}
                  disabled={rsvpBusy}
                  counts={rsvpCounts}
                  mode="compact"
                  onSelect={(status) => onSelectRsvp(activity.id, status)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
