import { useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  ChevronLeft,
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

interface CountdownCardProps {
  activity: Activity;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  rsvpBusy: boolean;
  currentIndex: number;
  totalCount: number;
  completedSummary: {
    totalCompleted: number;
    baiyueCompleted: number;
  };
  onPrev: () => void;
  onNext: () => void;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDetail: (activity: Activity) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onViewCompletedHistory: () => void;
  onPointerDown?: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp?: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel?: () => void;
}

function computeCountdownParts(targetMs: number, nowMs: number) {
  const diffMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isStarted: diffMs <= 0 };
}

function LiveCountdown({
  targetDate,
  endDate,
  status,
  completed,
  isTentative,
}: {
  targetDate: Date;
  endDate?: Date | null;
  status: Activity['status'];
  completed?: boolean;
  isTentative?: boolean;
}) {
  const isDateOnlyMidnight =
    targetDate.getHours() === 0 && targetDate.getMinutes() === 0;
  const targetMs = targetDate.getTime();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    if (completed || status === 'cancelled' || currentNow >= targetMs) {
      return;
    }

    const timer = window.setInterval(() => {
      const nextNow = Date.now();
      setNowMs(nextNow);
      if (nextNow >= targetMs) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetMs, completed, status]);

  const { days, hours, minutes, seconds, isStarted } = computeCountdownParts(
    targetMs,
    nowMs
  );

  if (completed || status === 'cancelled' || isStarted) {
    const stateLabel = completed
      ? '這場挑戰已完成'
      : status === 'cancelled'
        ? '此活動已取消'
        : endDate && nowMs > endDate.getTime()
          ? '活動已結束'
          : '挑戰進行中，祝一切順利！';

    return (
      <div className="py-3 text-center">
        <p className="text-xl font-bold tracking-tight text-[var(--color-brand)] sm:text-2xl">
          {stateLabel}
        </p>
      </div>
    );
  }

  const leadLabel = isTentative
    ? '距離暫定出發日還有'
    : isDateOnlyMidnight
      ? '距離活動日還有'
      : '距離出發還有';

  return (
    <div aria-live="off" className="flex w-full flex-col items-center">
      <p className="mb-2 text-xs font-medium tracking-wider text-neutral-400">
        {leadLabel}
      </p>

      {/* 第一層：沉穩有力的品牌亮橘天數 */}
      <div className="flex flex-col items-center">
        <span className="font-display text-[72px] font-extrabold leading-[0.86] tracking-tight text-[var(--color-brand)] min-[390px]:text-[80px] sm:text-[96px]">
          {days}
        </span>
        <span className="mt-1.5 text-xs font-semibold tracking-widest text-neutral-300">
          天
        </span>
      </div>

      {/* 第二層：小時、分鐘、秒數統一基準線 */}
      <div className="mt-4 grid max-w-full grid-cols-[auto_auto_auto] items-baseline justify-center gap-x-6 gap-y-1 min-[390px]:gap-x-8 sm:mt-5 sm:gap-x-10">
        <span className="font-display min-w-[2ch] text-center text-[32px] font-bold leading-[0.88] tracking-tight text-white min-[390px]:text-[36px] sm:text-[42px]">
          {String(hours).padStart(2, '0')}
        </span>
        <span className="font-display min-w-[2ch] text-center text-[32px] font-bold leading-[0.88] tracking-tight text-white min-[390px]:text-[36px] sm:text-[42px]">
          {String(minutes).padStart(2, '0')}
        </span>
        <span className="font-display min-w-[2ch] text-center text-[24px] font-semibold leading-[0.88] tracking-tight text-neutral-400 min-[390px]:text-[26px] sm:text-[30px]">
          {String(seconds).padStart(2, '0')}
        </span>

        <span className="text-center text-[11px] font-medium text-neutral-400">
          時
        </span>
        <span className="text-center text-[11px] font-medium text-neutral-400">
          分
        </span>
        <span className="text-center text-[11px] font-medium text-neutral-500">
          秒
        </span>
      </div>
    </div>
  );
}

function getHeroTheme(sportKey: SportVisualMeta['key']): {
  bgStyle: string;
  horizonGlow: string;
  fadeColor: string;
  accentTint: string;
} {
  switch (sportKey) {
    case 'hiking':
      return {
        bgStyle:
          'linear-gradient(180deg, #121313 0%, #10241D 34%, #131B18 64%, #121313 100%)',
        horizonGlow:
          'radial-gradient(ellipse 80% 42% at 72% 28%, rgba(255, 128, 64, 0.12) 0%, rgba(8, 125, 92, 0.15) 48%, transparent 82%)',
        fadeColor: '#121313',
        accentTint: '#34D399',
      };
    case 'marathon':
      return {
        bgStyle:
          'linear-gradient(180deg, #121313 0%, #0F1A30 34%, #131823 64%, #121313 100%)',
        horizonGlow:
          'radial-gradient(ellipse 80% 42% at 72% 28%, rgba(255, 110, 48, 0.11) 0%, rgba(37, 99, 235, 0.17) 48%, transparent 82%)',
        fadeColor: '#121313',
        accentTint: '#60A5FA',
      };
    case 'harco':
      return {
        bgStyle:
          'linear-gradient(180deg, #121313 0%, #221810 34%, #191512 64%, #121313 100%)',
        horizonGlow:
          'radial-gradient(ellipse 80% 42% at 72% 28%, rgba(255, 80, 0, 0.16) 0%, rgba(166, 106, 33, 0.15) 48%, transparent 82%)',
        fadeColor: '#121313',
        accentTint: '#F59E0B',
      };
    case 'harco_workout':
      return {
        bgStyle:
          'linear-gradient(180deg, #121313 0%, #261112 34%, #191314 64%, #121313 100%)',
        horizonGlow:
          'radial-gradient(ellipse 80% 42% at 72% 28%, rgba(220, 38, 38, 0.18) 0%, rgba(255, 80, 0, 0.09) 48%, transparent 82%)',
        fadeColor: '#121313',
        accentTint: '#F87171',
      };
    case 'weight':
      return {
        bgStyle:
          'linear-gradient(180deg, #121313 0%, #1C1C1C 34%, #161616 64%, #121313 100%)',
        horizonGlow:
          'radial-gradient(ellipse 80% 42% at 72% 28%, rgba(229, 229, 229, 0.11) 0%, rgba(115, 115, 115, 0.09) 48%, transparent 82%)',
        fadeColor: '#121313',
        accentTint: '#E5E5E5',
      };
    case 'swimming':
      return {
        bgStyle:
          'linear-gradient(180deg, #121313 0%, #0C212C 34%, #111C23 64%, #121313 100%)',
        horizonGlow:
          'radial-gradient(ellipse 80% 42% at 72% 28%, rgba(56, 189, 248, 0.15) 0%, rgba(2, 132, 199, 0.13) 48%, transparent 82%)',
        fadeColor: '#121313',
        accentTint: '#38BDF8',
      };
    default:
      return {
        bgStyle:
          'linear-gradient(180deg, #121313 0%, #1B1B1B 34%, #161616 64%, #121313 100%)',
        horizonGlow:
          'radial-gradient(ellipse 80% 42% at 72% 28%, rgba(163, 163, 163, 0.12) 0%, transparent 78%)',
        fadeColor: '#121313',
        accentTint: '#D4D4D4',
      };
  }
}

function SportBackdropArtwork({
  sportKey,
  horizonGlow,
  fadeColor,
  coverPhotoUrl,
}: {
  sportKey: SportVisualMeta['key'];
  horizonGlow: string;
  fadeColor: string;
  coverPhotoUrl?: string | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 若使用者自行上傳真實活動封面照片，優先以低調深色壓暗呈現 */}
      {coverPhotoUrl ? (
        <>
          <img
            src={coverPhotoUrl}
            alt=""
            className="h-full w-full object-cover opacity-30"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, rgba(18,19,19,0.55) 0%, rgba(18,19,19,0.72) 55%, ${fadeColor} 100%)`,
            }}
          />
        </>
      ) : (
        <>
          <div className="absolute inset-0" style={{ background: horizonGlow }} />

          {sportKey === 'hiking' && (
            <svg
              viewBox="0 0 420 520"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full text-white"
            >
              <path
                d="M0 280 C60 250, 108 212, 168 228 C228 244, 268 152, 326 160 C366 166, 392 198, 420 184 L420 520 L0 520 Z"
                fill="currentColor"
                opacity="0.026"
              />
              <path
                d="M0 280 C60 250, 108 212, 168 228 C228 244, 268 152, 326 160 C366 166, 392 198, 420 184"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.08"
              />
            </svg>
          )}

          {sportKey === 'marathon' && (
            <svg
              viewBox="0 0 420 520"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full text-white"
            >
              <path
                d="M36 460 C145 308, 265 182, 420 88"
                stroke="currentColor"
                strokeWidth="1.6"
                opacity="0.065"
              />
              <path
                d="M120 460 C215 332, 315 224, 420 148"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="8 8"
                opacity="0.07"
              />
            </svg>
          )}

          {sportKey === 'harco' && (
            <svg
              viewBox="0 0 420 520"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full text-white"
            >
              <path
                d="M210 40 L306 200 L210 360"
                stroke="currentColor"
                strokeWidth="14"
                opacity="0.022"
              />
              <path
                d="M280 40 L376 200 L280 360"
                stroke="currentColor"
                strokeWidth="10"
                opacity="0.035"
              />
            </svg>
          )}

          {sportKey === 'harco_workout' && (
            <svg
              viewBox="0 0 420 520"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full text-white"
            >
              <path
                d="M0 240 L110 240 L142 182 L176 296 L210 156 L246 276 L278 240 L420 240"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.08"
              />
            </svg>
          )}

          {sportKey === 'swimming' && (
            <svg
              viewBox="0 0 420 520"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full text-white"
            >
              <path
                d="M0 218 C72 194, 146 238, 218 214 C290 190, 356 230, 420 208"
                stroke="currentColor"
                strokeWidth="1.2"
                opacity="0.065"
              />
              <path
                d="M0 264 C78 242, 154 282, 232 258 C304 236, 362 270, 420 250"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.045"
              />
            </svg>
          )}

          <div
            className="absolute inset-x-0 bottom-0 h-44"
            style={{
              background: `linear-gradient(to bottom, transparent 0%, ${fadeColor}CC 65%, ${fadeColor} 100%)`,
            }}
          />
        </>
      )}
    </div>
  );
}

export function CountdownCard({
  activity,
  currentUid,
  usersById,
  rsvpBusy,
  currentIndex,
  totalCount,
  completedSummary,
  onPrev,
  onNext,
  onSelectRsvp,
  onOpenDetail,
  onOpenDiscussion,
  onViewCompletedHistory,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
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
  const hasMultiple = totalCount > 1;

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
  const rsvpLocked = isActivityRsvpLocked(activity);

  return (
    <section
      aria-label="我們的下一站挑戰倒數"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      style={{ background: theme.bgStyle }}
      className="relative flex min-h-full flex-1 flex-col overflow-hidden text-white touch-pan-y lg:rounded-[16px]"
    >
      <SportBackdropArtwork
        sportKey={sport.key}
        horizonGlow={theme.horizonGlow}
        fadeColor={theme.fadeColor}
        coverPhotoUrl={activity.memoryPhotoUrl}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[680px] flex-1 flex-col justify-between gap-6 px-5 pb-4 pt-5 sm:px-7 sm:py-7">
        {/* 1. 頂部區：全站標題「我們的下一站」＋ 輪播切換 ＋ 活動名稱與日期地點 */}
        <div className="shrink-0 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">
                我們的下一站
              </h1>
              <p className="text-[11px] font-medium text-neutral-400">
                下一站，一起出發
              </p>
            </div>

            {hasMultiple && (
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="上一場挑戰"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-neutral-200 transition hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                </button>
                <span className="tabular-nums min-w-[34px] text-center text-xs font-semibold text-neutral-300">
                  {currentIndex + 1} / {totalCount}
                </span>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="下一場挑戰"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-neutral-200 transition hover:bg-white/10 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(activity)}
            aria-label={`查看 ${activity.title} 詳細資料`}
            className="group block w-full text-left"
          >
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

            <h2 className="mt-3 break-words text-[26px] font-bold leading-tight tracking-tight text-white transition group-hover:text-neutral-200 sm:text-[32px]">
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
        </div>

        {/* 2. 中央焦點區：雙層即時倒數 */}
        <button
          type="button"
          onClick={() => onOpenDetail(activity)}
          aria-label={`查看 ${activity.title} 倒數與詳情`}
          className="flex flex-1 flex-col items-center justify-center py-2 text-center"
        >
          <LiveCountdown
            targetDate={activity.eventDate}
            endDate={activity.endDate}
            status={activity.status}
            completed={activity.completed}
            isTentative={lifecycle.kind === 'tentative'}
          />

          {activity.registrationDeadline &&
            deadlineInfo &&
            !deadlineInfo.isExpired && (
              <div className="tabular-nums mt-4 inline-flex items-center gap-1.5 rounded-[6px] bg-white/10 px-2.5 py-1 text-xs font-medium text-amber-300">
                <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>
                  報名截止 {formatDateOnly(activity.registrationDeadline)}（
                  {deadlineInfo.label}）
                </span>
              </div>
            )}
        </button>

        {/* 3. 底部互動區：朋友陪伴文案 ＋ 一起討論／參與意願 ＋ 精簡完成紀錄入口 */}
        <div className="shrink-0 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {goingUids.length > 0 && (
                <div className="flex shrink-0 -space-x-2">
                  {goingUids.slice(0, 5).map((uid) => (
                    <UserAvatar
                      key={uid}
                      user={usersById[uid]}
                      size="sm"
                      className="ring-2 ring-[#121313]"
                    />
                  ))}
                  {goingUids.length > 5 && (
                    <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold text-white ring-2 ring-[#121313]">
                      +{goingUids.length - 5}
                    </span>
                  )}
                </div>
              )}
              <p className="min-w-0 text-xs font-medium leading-snug text-neutral-200 sm:text-[13px]">
                {companionText}
              </p>
            </div>

            <div
              className={`grid gap-2.5 ${rsvpLocked ? 'grid-cols-1' : 'grid-cols-2'}`}
            >
              <button
                type="button"
                onClick={() => onOpenDiscussion(activity)}
                aria-label={`與夥伴一起討論 ${activity.title}`}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[10px] border border-white/15 bg-white/10 px-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span>一起討論</span>
              </button>

              {!rsvpLocked && (
                <ParticipationStatus
                  currentStatus={myStatus}
                  disabled={rsvpBusy}
                  counts={rsvpCounts}
                  mode="compact"
                  surface="dark"
                  fullWidth
                  onSelect={(status) => onSelectRsvp(activity.id, status)}
                />
              )}
            </div>
          </div>

          {/* 精簡完成紀錄入口：融入全幅底部，不產生外框割裂 */}
          {completedSummary.totalCompleted > 0 && (
            <button
              type="button"
              onClick={onViewCompletedHistory}
              className="group flex min-h-[40px] w-full items-center justify-between gap-2 border-t border-white/10 pt-3 text-left transition hover:text-white"
            >
              <span className="inline-flex min-w-0 items-center gap-2 text-xs text-neutral-400">
                <Award
                  className="h-3.5 w-3.5 shrink-0 text-neutral-400"
                  strokeWidth={1.9}
                />
                <span className="tabular-nums truncate">
                  已共同完成 {completedSummary.totalCompleted} 場挑戰
                  {completedSummary.baiyueCompleted > 0
                    ? ` · 百岳 ${completedSummary.baiyueCompleted} 座`
                    : ''}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-neutral-300 transition group-hover:text-white">
                <span>完成紀錄</span>
                <ChevronRight
                  className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
