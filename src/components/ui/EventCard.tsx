import { Calendar, CheckCircle2, Clock, MapPin, MessageSquare } from 'lucide-react';
import type { Activity, RsvpStatus, UserProfile } from '../../types/models';
import {
  formatActivityDateRange,
  formatDateOnly,
  getDeadlineCountdown,
} from '../../lib/dateUtils';
import {
  getActivityLifecycleStatus,
  getSportVisualMeta,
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
  const isLottery = /抽籤|抽選/i.test(activity.description);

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
      className="cursor-pointer rounded-[12px] bg-[var(--color-bg-card)] p-4 transition hover:bg-neutral-50/80"
    >
      <div className="flex items-start gap-3.5">
        {/* 左側：精簡日期方塊與運動分類色條 */}
        <div className="relative flex w-12 shrink-0 flex-col items-center rounded-[10px] bg-[var(--color-bg-page)] py-2">
          <span
            aria-hidden="true"
            className="absolute inset-x-2 top-0 h-[3px] rounded-b-full"
            style={{ backgroundColor: sport.accentColor }}
          />
          <span className="font-display mt-0.5 text-2xl font-bold leading-none text-[var(--color-text-primary)]">
            {dayNum}
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
            週{weekday}
          </span>
        </div>

        {/* 右側主資訊 */}
        <div className="min-w-0 flex-1">
          {/* 第一列：運動分類 ＋ 活動進度狀態（明確區分於個人意願） */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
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
            </div>

            {(lifecycle.kind !== 'confirmed' || activity.completed) && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold ${lifecycleClass}`}
              >
                {activity.completed && (
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                )}
                {lifecycle.label}
              </span>
            )}
          </div>

          {/* 活動名稱 */}
          <h3 className="mt-1 text-[16px] font-bold leading-snug text-[var(--color-text-primary)] break-words">
            {activity.title}
          </h3>

          {/* 活動日期時間與地點 */}
          <div className="tabular-nums mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
              <span>
                {formatActivityDateRange(activity.eventDate, activity.endDate, false)}
              </span>
            </span>

            {activity.location && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                <span className="truncate">{activity.location}</span>
              </span>
            )}
          </div>

          {/* 報名／抽籤截止提醒（與活動日期明確分開顯示） */}
          {!activity.completed &&
            activity.registrationDeadline &&
            deadlineInfo &&
            !deadlineInfo.isExpired && (
              <div
                className={`tabular-nums mt-2 inline-flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-[11px] font-semibold ${
                  deadlineInfo.isUrgent
                    ? 'bg-[var(--status-danger-bg)] text-[var(--status-danger)]'
                    : 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]'
                }`}
              >
                <Clock className="h-3 w-3 shrink-0" strokeWidth={2.1} />
                <span>
                  {isLottery ? '抽籤截止' : '報名截止'}{' '}
                  {formatDateOnly(activity.registrationDeadline)}（
                  {deadlineInfo.label}）
                </span>
              </div>
            )}

          {/* 底部：參與者頭像 ＋ 精簡參與意願按鈕（不再重複三顆大按鈕） */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--color-border)] pt-3">
            <ParticipantAvatarGroup
              rsvps={activity.rsvps}
              usersById={usersById}
              maxVisible={4}
            />

            <div className="flex items-center gap-1.5">
              {onOpenDiscussion && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDiscussion(activity);
                  }}
                  aria-label={`進入 ${activity.title} 討論串`}
                  className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
                >
                  <MessageSquare className="h-4 w-4" strokeWidth={1.9} />
                </button>
              )}

              {!activity.completed && activity.status !== 'cancelled' && (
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
