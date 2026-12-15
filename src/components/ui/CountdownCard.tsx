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
  isActivityRsvpLocked,
  isBaiyueActivity,
  type SportVisualMeta,
} from '../../lib/sportMeta';
import { UserAvatar } from '../profile/UserAvatar';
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

function getHeroTheme(sportKey: SportVisualMeta['key']): {
  bgStyle: string;
  horizonGlow: string;
  accentTint: string;
} {
  switch (sportKey) {
    case 'hiking':
      return {
        bgStyle:
          'linear-gradient(160deg, #10241D 0%, #16211D 42%, #151615 100%)',
        horizonGlow:
          'radial-gradient(ellipse 68% 48% at 78% 18%, rgba(255, 128, 64, 0.20) 0%, rgba(8, 125, 92, 0.16) 45%, transparent 78%)',
        accentTint: '#34D399',
      };
    case 'marathon':
      return {
        bgStyle:
          'linear-gradient(160deg, #101A30 0%, #151B28 42%, #141517 100%)',
        horizonGlow:
          'radial-gradient(ellipse 68% 48% at 78% 18%, rgba(255, 110, 48, 0.18) 0%, rgba(37, 99, 235, 0.20) 48%, transparent 78%)',
        accentTint: '#60A5FA',
      };
    case 'harco':
      return {
        bgStyle:
          'linear-gradient(160deg, #241910 0%, #1C1713 44%, #141414 100%)',
        horizonGlow:
          'radial-gradient(ellipse 68% 48% at 78% 18%, rgba(255, 80, 0, 0.24) 0%, rgba(166, 106, 33, 0.18) 48%, transparent 78%)',
        accentTint: '#F59E0B',
      };
    case 'swimming':
      return {
        bgStyle:
          'linear-gradient(160deg, #0C222E 0%, #121F27 44%, #141618 100%)',
        horizonGlow:
          'radial-gradient(ellipse 68% 48% at 78% 18%, rgba(56, 189, 248, 0.22) 0%, rgba(2, 132, 199, 0.16) 48%, transparent 78%)',
        accentTint: '#38BDF8',
      };
    default:
      return {
        bgStyle:
          'linear-gradient(160deg, #201C19 0%, #181716 44%, #141414 100%)',
        horizonGlow:
          'radial-gradient(ellipse 68% 48% at 78% 18%, rgba(255, 80, 0, 0.20) 0%, transparent 75%)',
        accentTint: '#FB923C',
      };
  }
}

/**
 * 統一品牌風格之運動分類主視覺插畫（非虛構實景照片，兼具晨曦氛圍與戶外層次）
 */
function SportBackdropArtwork({
  sportKey,
  horizonGlow,
}: {
  sportKey: SportVisualMeta['key'];
  horizonGlow: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 晨曦／環境氛圍光 */}
      <div className="absolute inset-0" style={{ background: horizonGlow }} />

      {sportKey === 'hiking' && (
        <svg
          viewBox="0 0 420 240"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-56 w-full text-white"
        >
          {/* 遠方柔和等高線與山稜 */}
          <path
            d="M0 165 C55 148, 92 122, 148 134 C205 146, 248 76, 304 82 C348 87, 378 118, 420 104 L420 240 L0 240 Z"
            fill="currentColor"
            opacity="0.045"
          />
          {/* 中景層疊稜線 */}
          <path
            d="M40 198 C108 170, 160 112, 224 128 C278 142, 316 96, 366 108 C392 114, 408 132, 420 142 L420 240 L40 240 Z"
            fill="currentColor"
            opacity="0.06"
          />
          {/* 細緻稜線高光與雲霧線 */}
          <path
            d="M148 134 C205 146, 248 76, 304 82 C348 87, 378 118, 420 104"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.18"
          />
          <path
            d="M190 156 C246 146, 294 122, 366 108"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 5"
            opacity="0.12"
          />
        </svg>
      )}

      {sportKey === 'marathon' && (
        <svg
          viewBox="0 0 420 240"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-56 w-full text-white"
        >
          <path
            d="M80 240 C175 150, 275 84, 420 34"
            stroke="currentColor"
            strokeWidth="2.2"
            opacity="0.14"
          />
          <path
            d="M126 240 C210 162, 298 102, 420 62"
            stroke="currentColor"
            strokeWidth="1.8"
            opacity="0.10"
          />
          <path
            d="M172 240 C244 176, 322 124, 420 92"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="8 8"
            opacity="0.16"
          />
          <path
            d="M218 240 C278 190, 344 148, 420 124"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.08"
          />
        </svg>
      )}

      {sportKey === 'harco' && (
        <svg
          viewBox="0 0 420 240"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-56 w-full text-white"
        >
          <path
            d="M210 0 L282 120 L210 240"
            stroke="currentColor"
            strokeWidth="18"
            opacity="0.045"
          />
          <path
            d="M268 0 L340 120 L268 240"
            stroke="currentColor"
            strokeWidth="14"
            opacity="0.065"
          />
          <path
            d="M324 0 L396 120 L324 240"
            stroke="currentColor"
            strokeWidth="10"
            opacity="0.085"
          />
        </svg>
      )}

      {sportKey === 'swimming' && (
        <svg
          viewBox="0 0 420 240"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-56 w-full text-white"
        >
          <path
            d="M0 104 C68 82, 134 126, 206 102 C278 78, 348 122, 420 96 L420 240 L0 240 Z"
            fill="currentColor"
            opacity="0.045"
          />
          <path
            d="M0 136 C72 114, 146 154, 218 132 C290 110, 356 148, 420 126"
            stroke="currentColor"
            strokeWidth="1.6"
            opacity="0.14"
          />
          <path
            d="M0 168 C78 148, 154 184, 232 162 C304 142, 362 174, 420 156"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.09"
          />
        </svg>
      )}

      {(sportKey === 'weight' || sportKey === 'other') && (
        <svg
          viewBox="0 0 420 240"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-56 w-full text-white"
        >
          <circle
            cx="336"
            cy="72"
            r="104"
            stroke="currentColor"
            strokeWidth="1.4"
            opacity="0.07"
          />
          <circle
            cx="336"
            cy="72"
            r="64"
            stroke="currentColor"
            strokeWidth="1.4"
            opacity="0.10"
          />
        </svg>
      )}
    </div>
  );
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
  const theme = getHeroTheme(sport.key);
  const lifecycle = getActivityLifecycleStatus(activity);
  const isBaiyue = isBaiyueActivity(activity);

  const goingUids: string[] = [];
  const rsvpCounts: Record<RsvpStatus, number> = {
    going: 0,
    maybe: 0,
    not_going: 0,
  };
  for (const [uid, entry] of Object.entries(activity.rsvps)) {
    if (entry.status in rsvpCounts) {
      rsvpCounts[entry.status] += 1;
      if (entry.status === 'going') goingUids.push(uid);
    }
  }

  // 嚴格依「自己 / 其他朋友 / 實際同行人數」呈現誠實且有溫度的陪伴文案
  const isMeGoing = goingUids.includes(currentUid);
  const otherGoingUids = goingUids.filter((uid) => uid !== currentUid);

  const companionText = (() => {
    if (isMeGoing && otherGoingUids.length === 0) {
      return '你已表態出發，約朋友一起加入';
    }
    if (isMeGoing && otherGoingUids.length === 1) {
      const friendName = usersById[otherGoingUids[0]]?.displayName || '夥伴';
      return `你和 ${friendName} 準備一起出發`;
    }
    if (isMeGoing && otherGoingUids.length >= 2) {
      const firstFriend = usersById[otherGoingUids[0]]?.displayName || '夥伴';
      return `你、${firstFriend} 等 ${goingUids.length} 人準備一起出發`;
    }
    if (!isMeGoing && otherGoingUids.length === 1) {
      const friendName = usersById[otherGoingUids[0]]?.displayName || '夥伴';
      return `${friendName} 準備出發，一起加入吧`;
    }
    if (!isMeGoing && otherGoingUids.length >= 2) {
      const firstTwo = otherGoingUids
        .slice(0, 2)
        .map((uid) => usersById[uid]?.displayName || '夥伴')
        .join('、');
      return otherGoingUids.length === 2
        ? `${firstTwo} 準備一起出發`
        : `${firstTwo} 等 ${otherGoingUids.length} 位朋友準備出發`;
    }
    if (rsvpCounts.maybe > 0) {
      if (myStatus === 'maybe' && rsvpCounts.maybe === 1) {
        return '你正在觀望中，問問大家要不要一起衝';
      }
      return `${rsvpCounts.maybe} 位朋友正在觀望，要不要一起衝？`;
    }
    return '還沒人表態，發起這場冒險的第一步';
  })();

  const deadlineInfo = activity.registrationDeadline
    ? getDeadlineCountdown(activity.registrationDeadline)
    : null;

  const badgeLabel = isBaiyue ? '台灣百岳' : sport.label;

  return (
    <section
      aria-label="下一場挑戰倒數"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ background: theme.bgStyle }}
      className="relative flex min-h-[410px] flex-col justify-between overflow-hidden rounded-[16px] text-white sm:min-h-[440px]"
    >
      <SportBackdropArtwork
        sportKey={sport.key}
        horizonGlow={theme.horizonGlow}
      />

      <div className="relative z-10 flex flex-1 flex-col justify-between p-5 sm:p-7">
        {/* 1. 頂部：單一分類標籤 ＋ 暫定標記 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
              <SportIcon
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: theme.accentTint }}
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

          <span className="text-[11px] font-medium tracking-wider text-neutral-300/80">
            下一站，一起出發
          </span>
        </div>

        {/* 2. 視覺主層級：活動名稱 → 出發日期與地點 → 齊整基準線倒數 */}
        <button
          type="button"
          onClick={() => onOpenDetail(activity)}
          aria-label={`查看 ${activity.title} 詳細資料`}
          className="group mt-4 block w-full text-left"
        >
          <h2 className="break-words text-[26px] font-bold leading-tight tracking-tight text-white transition group-hover:text-neutral-200 sm:text-[32px]">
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

          {/* 統一基準線與等寬比例的大型即時倒數（主視覺焦點） */}
          <div className="mt-7 flex items-baseline gap-4 border-y border-white/10 py-5 sm:gap-7 sm:py-6">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-[68px] font-extrabold leading-[0.86] tracking-tight text-[var(--color-brand)] sm:text-[84px]">
                {countdown.days}
              </span>
              <span className="text-sm font-semibold text-neutral-300 sm:text-base">
                天
              </span>
            </div>

            <span
              aria-hidden="true"
              className="h-9 w-px self-center bg-white/12"
            />

            <div className="flex items-baseline gap-4 sm:gap-6">
              <div className="flex items-baseline gap-1">
                <span className="font-display text-[46px] font-bold leading-[0.86] tracking-tight text-white sm:text-[56px]">
                  {String(countdown.hours).padStart(2, '0')}
                </span>
                <span className="text-xs font-semibold text-neutral-400 sm:text-sm">
                  時
                </span>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="font-display text-[46px] font-bold leading-[0.86] tracking-tight text-white sm:text-[56px]">
                  {String(countdown.minutes).padStart(2, '0')}
                </span>
                <span className="text-xs font-semibold text-neutral-400 sm:text-sm">
                  分
                </span>
              </div>
            </div>
          </div>
        </button>

        {/* 報名截止提醒（若有） */}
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

        {/* 3. 陪伴感與精簡互動列：真實朋友頭像文案 ＋ 討論 ＋ 精簡狀態按鈕 */}
        <div className="mt-4 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            {goingUids.length > 0 && (
              <div className="flex shrink-0 -space-x-2">
                {goingUids.slice(0, 5).map((uid) => (
                  <UserAvatar
                    key={uid}
                    user={usersById[uid]}
                    size="sm"
                    className="ring-2 ring-[#151615]"
                  />
                ))}
                {goingUids.length > 5 && (
                  <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold text-white ring-2 ring-[#151615]">
                    +{goingUids.length - 5}
                  </span>
                )}
              </div>
            )}
            <p className="min-w-0 text-xs font-medium leading-snug text-neutral-200 sm:text-[13px]">
              {companionText}
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onOpenDiscussion(activity)}
              aria-label={`進入 ${activity.title} 討論串`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>討論</span>
            </button>

            {!isActivityRsvpLocked(activity) && (
              <ParticipationStatus
                currentStatus={myStatus}
                disabled={rsvpBusy}
                counts={rsvpCounts}
                mode="compact"
                surface="dark"
                onSelect={(status) => onSelectRsvp(activity.id, status)}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
