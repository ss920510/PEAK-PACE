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
  glowColor: string;
} {
  switch (sportKey) {
    case 'hiking':
      return {
        bgStyle:
          'linear-gradient(155deg, #13221D 0%, #161A18 48%, #141414 100%)',
        glowColor: 'rgba(8, 125, 92, 0.24)',
      };
    case 'marathon':
      return {
        bgStyle:
          'linear-gradient(155deg, #121B2E 0%, #16181F 48%, #141414 100%)',
        glowColor: 'rgba(37, 99, 235, 0.22)',
      };
    case 'harco':
      return {
        bgStyle:
          'linear-gradient(155deg, #241B12 0%, #1A1714 48%, #141414 100%)',
        glowColor: 'rgba(255, 80, 0, 0.20)',
      };
    case 'swimming':
      return {
        bgStyle:
          'linear-gradient(155deg, #0E222D 0%, #141B20 48%, #141414 100%)',
        glowColor: 'rgba(2, 132, 199, 0.24)',
      };
    default:
      return {
        bgStyle:
          'linear-gradient(155deg, #1F1C1A 0%, #171717 50%, #141414 100%)',
        glowColor: 'rgba(255, 80, 0, 0.16)',
      };
  }
}

function SportBackdropArtwork({
  sportKey,
  glowColor,
}: {
  sportKey: SportVisualMeta['key'];
  glowColor: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 柔和環境光暈 */}
      <div
        className="absolute -right-12 -top-12 h-56 w-56 rounded-full blur-3xl"
        style={{ background: glowColor }}
      />

      {/* 依運動類型切換專屬品牌向量插畫（不偽造實景照片或虛構路線數據） */}
      {sportKey === 'hiking' && (
        <svg
          viewBox="0 0 400 220"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-52 w-full text-white"
        >
          <path
            d="M0 190 L82 118 L142 154 L232 62 L308 134 L356 88 L400 132 L400 220 L0 220 Z"
            fill="currentColor"
            opacity="0.06"
          />
          <path
            d="M48 210 L165 112 L232 162 L316 86 L400 165 L400 220 L48 220 Z"
            fill="currentColor"
            opacity="0.05"
          />
          <path
            d="M82 118 L142 154 L232 62 L308 134 L356 88"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.14"
          />
        </svg>
      )}

      {sportKey === 'marathon' && (
        <svg
          viewBox="0 0 400 220"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-52 w-full text-white"
        >
          <path
            d="M110 220 Q220 90 400 42"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.12"
          />
          <path
            d="M148 220 Q248 112 400 72"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.09"
          />
          <path
            d="M186 220 Q276 134 400 102"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.06"
          />
          <path
            d="M224 220 Q304 156 400 132"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            opacity="0.14"
          />
        </svg>
      )}

      {sportKey === 'harco' && (
        <svg
          viewBox="0 0 400 220"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-52 w-full text-white"
        >
          <path
            d="M210 20 L270 110 L210 200"
            stroke="currentColor"
            strokeWidth="14"
            opacity="0.05"
          />
          <path
            d="M265 20 L325 110 L265 200"
            stroke="currentColor"
            strokeWidth="14"
            opacity="0.07"
          />
          <path
            d="M320 20 L380 110 L320 200"
            stroke="currentColor"
            strokeWidth="14"
            opacity="0.09"
          />
        </svg>
      )}

      {sportKey === 'swimming' && (
        <svg
          viewBox="0 0 400 220"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-52 w-full text-white"
        >
          <path
            d="M0 95 Q60 72 120 95 T240 95 T360 95 T440 95"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.11"
          />
          <path
            d="M0 128 Q60 105 120 128 T240 128 T360 128 T440 128"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.08"
          />
          <path
            d="M0 161 Q60 138 120 161 T240 161 T360 161 T440 161"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.05"
          />
        </svg>
      )}

      {(sportKey === 'weight' || sportKey === 'other') && (
        <svg
          viewBox="0 0 400 220"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute inset-x-0 top-0 h-52 w-full text-white"
        >
          <circle
            cx="330"
            cy="70"
            r="92"
            stroke="currentColor"
            strokeWidth="1.5"
            opacity="0.08"
          />
          <circle
            cx="330"
            cy="70"
            r="56"
            stroke="currentColor"
            strokeWidth="1.5"
            opacity="0.11"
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

  // 以真實參與夥伴名稱營造陪伴感
  const companionText = (() => {
    if (goingUids.length === 0) {
      if (rsvpCounts.maybe > 0) {
        return `${rsvpCounts.maybe} 位夥伴正在考慮，要不要一起衝？`;
      }
      return '還沒人表態，約大家一起出發吧';
    }
    const names = goingUids
      .slice(0, 2)
      .map((uid) => usersById[uid]?.displayName || '夥伴');
    if (goingUids.length === 1) {
      return `${names[0]} 準備一起出發`;
    }
    if (goingUids.length === 2) {
      return `${names[0]}、${names[1]} 準備一起出發`;
    }
    return `${names[0]}、${names[1]} 等 ${goingUids.length} 位夥伴一起出發`;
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
      className="relative overflow-hidden rounded-[16px] text-white"
    >
      <SportBackdropArtwork
        sportKey={sport.key}
        glowColor={theme.glowColor}
      />

      <div className="relative z-10 p-5 sm:p-6">
        {/* 頂部：單一運動分類 ＋ 暫定提示 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{ backgroundColor: `${sport.accentColor}2E` }}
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

          <span className="text-[11px] font-medium tracking-wide text-neutral-400">
            下一站，一起出發
          </span>
        </div>

        {/* 核心視覺：剩餘天數大倒數 ＋ 活動名稱與出發資訊 */}
        <button
          type="button"
          onClick={() => onOpenDetail(activity)}
          aria-label={`查看 ${activity.title} 詳細資料`}
          className="group mt-5 block w-full text-left"
        >
          {/* 沉浸式大型倒數：以剩餘天數為情感焦點，時分沉穩相伴 */}
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-[68px] font-extrabold leading-[0.9] tracking-tight text-[var(--color-brand)] sm:text-[84px]">
                {countdown.days}
              </span>
              <span className="text-base font-bold text-neutral-300 sm:text-lg">
                天後出發
              </span>
            </div>

            <div className="tabular-nums flex items-baseline gap-2.5 text-neutral-300">
              <span className="inline-flex items-baseline gap-0.5">
                <span className="font-display text-3xl font-bold leading-none text-white sm:text-4xl">
                  {String(countdown.hours).padStart(2, '0')}
                </span>
                <span className="text-xs font-medium text-neutral-400">時</span>
              </span>
              <span className="inline-flex items-baseline gap-0.5">
                <span className="font-display text-3xl font-bold leading-none text-white sm:text-4xl">
                  {String(countdown.minutes).padStart(2, '0')}
                </span>
                <span className="text-xs font-medium text-neutral-400">分</span>
              </span>
            </div>
          </div>

          {/* 活動名稱 */}
          <h2 className="mt-5 break-words text-[26px] font-bold leading-snug tracking-tight text-white transition group-hover:text-neutral-200 sm:text-3xl">
            {activity.title}
          </h2>

          {/* 出發日期與地點（小螢幕自然換行） */}
          <div className="tabular-nums mt-2.5 space-y-1.5 text-xs font-medium text-neutral-300 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1 sm:space-y-0 sm:text-sm">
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

        {/* 報名截止提醒（若存在） */}
        {activity.registrationDeadline &&
          deadlineInfo &&
          !deadlineInfo.isExpired && (
            <div className="tabular-nums mt-3.5 inline-flex items-center gap-1.5 rounded-[6px] bg-white/10 px-2.5 py-1 text-xs font-medium text-amber-300">
              <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>
                報名截止 {formatDateOnly(activity.registrationDeadline)}（
                {deadlineInfo.label}）
              </span>
            </div>
          )}

        {/* 陪伴感區塊：真實朋友頭像 ＋ 夥伴名稱 ＋ 討論快速入口 */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            {goingUids.length > 0 && (
              <div className="flex shrink-0 -space-x-2">
                {goingUids.slice(0, 5).map((uid) => (
                  <UserAvatar
                    key={uid}
                    user={usersById[uid]}
                    size="sm"
                    className="ring-2 ring-[#161818]"
                  />
                ))}
                {goingUids.length > 5 && (
                  <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold text-white ring-2 ring-[#161818]">
                    +{goingUids.length - 5}
                  </span>
                )}
              </div>
            )}
            <p className="min-w-0 truncate text-xs font-medium text-neutral-200 sm:text-sm">
              {companionText}
            </p>
          </div>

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

        {/* 參與意願操作列（衝了／再看看／先 Pass） */}
        <div className="mt-3.5">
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
