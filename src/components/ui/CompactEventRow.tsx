import { ChevronRight, MapPin } from 'lucide-react';
import {
  RSVP_META,
  type Activity,
  type UserProfile,
} from '../../types/models';
import { getSportVisualMeta } from '../../lib/sportMeta';
import { getDeadlineCountdown } from '../../lib/dateUtils';
import { ParticipantAvatarGroup } from './ParticipantAvatarGroup';

interface CompactEventRowProps {
  activity: Activity;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  onClick: () => void;
}

const MONTHS_SHORT = [
  '1月',
  '2月',
  '3月',
  '4月',
  '5月',
  '6月',
  '7月',
  '8月',
  '9月',
  '10月',
  '11月',
  '12月',
];
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function CompactEventRow({
  activity,
  currentUid,
  usersById,
  onClick,
}: CompactEventRowProps) {
  const sport = getSportVisualMeta(
    activity.category,
    activity.customSportName,
    activity.title
  );
  const myStatus = activity.rsvps[currentUid]?.status;
  const countdown = getDeadlineCountdown(activity.eventDate);

  const monthLabel = MONTHS_SHORT[activity.eventDate.getMonth()];
  const dayNum = String(activity.eventDate.getDate()).padStart(2, '0');
  const weekday = WEEKDAYS[activity.eventDate.getDay()];

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[70px] w-full items-center gap-3 px-3.5 py-3 text-left transition hover:bg-[var(--color-bg-page)]/70"
    >
      {/* 精簡日期區塊 + 分類色條 */}
      <div className="relative flex w-12 shrink-0 flex-col items-center justify-center rounded-[8px] bg-[var(--color-bg-page)] py-1.5">
        <span
          aria-hidden="true"
          className="absolute inset-x-2 top-0 h-[3px] rounded-b-full"
          style={{ backgroundColor: sport.accentColor }}
        />
        <span className="mt-0.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
          {monthLabel}
        </span>
        <span className="font-display text-[22px] font-bold leading-none text-[var(--color-text-primary)]">
          {dayNum}
        </span>
        <span className="mt-0.5 text-[10px] text-[var(--color-text-secondary)]">
          週{weekday}
        </span>
      </div>

      {/* 活動標題與核心資訊 */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className="text-[11px] font-semibold"
            style={{ color: sport.textColor }}
          >
            {sport.label}
          </span>
          {!activity.completed && !countdown.isExpired && (
            <span className="tabular-nums text-[11px] font-medium text-[var(--color-text-secondary)]">
              · {countdown.daysLeft === 0 ? '今天登場' : `${countdown.daysLeft} 天後`}
            </span>
          )}
        </div>

        <p className="mt-0.5 truncate text-sm font-bold text-[var(--color-text-primary)]">
          {activity.title}
        </p>

        <div className="mt-1 flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
          {activity.location && (
            <span className="inline-flex min-w-0 items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={2} />
              <span className="truncate">{activity.location}</span>
            </span>
          )}
          <div className="hidden shrink-0 sm:block">
            <ParticipantAvatarGroup
              rsvps={activity.rsvps}
              usersById={usersById}
              maxVisible={3}
            />
          </div>
        </div>
      </div>

      {/* 右側：精簡狀態與箭頭 */}
      <div className="flex shrink-0 items-center gap-1.5">
        {myStatus && !activity.completed && (
          <span
            className={`rounded-[6px] px-2 py-0.5 text-[11px] font-semibold ${
              myStatus === 'going'
                ? 'bg-[#FFF3EB] text-[#B83800]'
                : myStatus === 'maybe'
                  ? 'bg-[#F0F0EC] text-[var(--color-text-primary)]'
                  : 'bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]'
            }`}
          >
            {RSVP_META[myStatus].shortLabel}
          </span>
        )}
        <ChevronRight
          className="h-4 w-4 text-[var(--color-text-secondary)]"
          strokeWidth={2}
        />
      </div>
    </button>
  );
}
