import { Calendar, Clock, MapPin, MessageSquare } from 'lucide-react';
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
  rsvpBusy: boolean;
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
  rsvpBusy,
  onSelectRsvp,
  onOpenDetail,
  onOpenDiscussion,
  onTouchStart,
  onTouchEnd,
}: CountdownCardProps) {
  const myStatus = activity.rsvps[currentUid]?.status;
  const sport = getSportVisualMeta(
    activity.category,
    activity.customSportName,
    activity.title
  );
  const SportIcon = sport.icon;
  const lifecycle = getActivityLifecycleStatus(activity);
  const isBaiyue = isBaiyueActivity(activity);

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
  const goingCount = rsvpCounts.going;

  // 單一精簡分類文字，不重複顯示登山與山岳
  const badgeLabel = isBaiyue ? '台灣百岳' : sport.label;

  return (
    <section
      aria-label="下一場挑戰倒數"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative overflow-hidden rounded-[14px] bg-[var(--color-bg-dark)] text-white"
    >
      {/* 低對比幾何品牌裝飾（不虛構地形或海拔，不影響可讀性） */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 140"
        fill="none"
        className="pointer-events-none absolute right-0 top-0 h-36 w-64 text-white opacity-[0.06]"
      >
        {activity.category === 'hiking' ? (
          <>
            <path
              d="M40 140 L145 36 L210 96 L258 48 L320 120 L320 140 Z"
              fill="currentColor"
            />
            <path
              d="M110 140 L186 64 L276 140 Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </>
        ) : (
          <>
            <path
              d="M60 140 Q170 40 320 20"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M100 140 Q195 65 320 48"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M140 140 Q220 90 320 76"
              stroke="currentColor"
              strokeWidth="2"
            />
          </>
        )}
      </svg>

      <div className="relative z-10 p-4 sm:p-5">
        {/* 頂部單一分類標籤 ＋ 暫定提示（若適用） */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            style={{ backgroundColor: `${sport.accentColor}26` }}
            className="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-semibold text-white"
          >
            <SportIcon
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: sport.accentColor }}
              strokeWidth={2.2}
            />
            <span>{badgeLabel}</span>
          </span>

          {lifecycle.kind === 'tentative' && (
            <span className="rounded-[6px] bg-white/10 px-2 py-1 text-[11px] font-medium text-neutral-300">
              日期暫定
            </span>
          )}
        </div>

        {/* 活動名稱、完整日期與地點（小螢幕自然換行） */}
        <button
          type="button"
          onClick={() => onOpenDetail(activity)}
          aria-label={`查看 ${activity.title} 詳細資料`}
          className="group mt-3 block w-full text-left"
        >
          <h2 className="break-words text-2xl font-bold leading-snug tracking-tight text-white transition group-hover:text-neutral-200 sm:text-[28px]">
            {activity.title}
          </h2>

          <div className="tabular-nums mt-2 space-y-1 text-xs font-medium text-neutral-300 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1 sm:space-y-0 sm:text-sm">
            <span className="flex items-start gap-1.5">
              <Calendar
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]"
                strokeWidth={2}
              />
              <span className="break-words">
                {formatActivityDateRange(
                  activity.eventDate,
                  activity.endDate,
                  true
                )}
              </span>
            </span>
            {activity.location && (
              <span className="flex items-start gap-1.5">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]"
                  strokeWidth={2}
                />
                <span className="break-words">{activity.location}</span>
              </span>
            )}
          </div>
        </button>

        {/* 倒數區塊：無厚重內框，純中文單位，直接融入深色主視覺 */}
        <div
          onClick={() => onOpenDetail(activity)}
          className="mt-5 grid cursor-pointer grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3.5"
        >
          <div className="flex items-baseline justify-center gap-1 px-1">
            <span className="font-display text-[46px] font-bold leading-none tracking-tight text-[var(--color-brand)] sm:text-[56px]">
              {countdown.days}
            </span>
            <span className="text-xs font-semibold text-neutral-400 sm:text-sm">
              天
            </span>
          </div>

          <div className="flex items-baseline justify-center gap-1 px-1">
            <span className="font-display text-[46px] font-bold leading-none tracking-tight text-white sm:text-[56px]">
              {String(countdown.hours).padStart(2, '0')}
            </span>
            <span className="text-xs font-semibold text-neutral-400 sm:text-sm">
              時
            </span>
          </div>

          <div className="flex items-baseline justify-center gap-1 px-1">
            <span className="font-display text-[46px] font-bold leading-none tracking-tight text-white sm:text-[56px]">
              {String(countdown.minutes).padStart(2, '0')}
            </span>
            <span className="text-xs font-semibold text-neutral-400 sm:text-sm">
              分
            </span>
          </div>
        </div>

        {/* 報名截止提醒（誠實標示為報名截止） */}
        {activity.registrationDeadline &&
          deadlineInfo &&
          !deadlineInfo.isExpired && (
            <div className="tabular-nums mt-3 inline-flex items-center gap-1.5 rounded-[6px] bg-white/10 px-2.5 py-1 text-xs font-medium text-amber-300">
              <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>
                報名截止 {formatDateOnly(activity.registrationDeadline)}（
                {deadlineInfo.label}）
              </span>
            </div>
          )}

        {/* 參與者同行資訊 ＋ 討論按鈕 */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <ParticipantAvatarGroup
            rsvps={activity.rsvps}
            usersById={usersById}
            maxVisible={5}
            surface="dark"
            summaryText={
              goingCount > 0 ? `${goingCount} 位夥伴同行` : '尚無夥伴表態'
            }
          />

          <button
            type="button"
            onClick={() => onOpenDiscussion(activity)}
            aria-label={`進入 ${activity.title} 討論串`}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[8px] border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>討論</span>
          </button>
        </div>

        {/* 精簡低權重參與狀態操作列 */}
        <div className="mt-3">
          <ParticipationStatus
            currentStatus={myStatus}
            disabled={rsvpBusy}
            counts={rsvpCounts}
            mode="compact"
            surface="dark"
            fullWidth
            onSelect={(status) => onSelectRsvp(activity.id, status)}
          />
        </div>
      </div>
    </section>
  );
}
