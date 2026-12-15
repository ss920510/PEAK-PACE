import { useEffect, useState } from 'react';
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

interface CountdownCardProps {
  activity: Activity;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  rsvpBusy: boolean;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDetail: (activity: Activity) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onTouchStart?: (e: React.TouchEvent<HTMLDivElement>) => void;
  onTouchEnd?: (e: React.TouchEvent<HTMLDivElement>) => void;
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

/**
 * 獨立倒數元件：僅在自身內部每秒更新，不觸發外層卡片與首頁重新渲染；
 * 活動開始後自動停止計時，依實際活動狀態顯示對應文案。
 */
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
      <p className="mb-2.5 text-xs font-medium tracking-wider text-neutral-400">
        {leadLabel}
      </p>

      {/* 雙層沉浸式倒數 — 第一層：大型品牌亮橘天數作為視覺核心 */}
      <div className="flex flex-col items-center">
        <span className="font-display text-[84px] font-extrabold leading-[0.84] tracking-tight text-[var(--color-brand)] min-[390px]:text-[96px] sm:text-[112px]">
          {days}
        </span>
        <span className="mt-2 text-xs font-semibold tracking-widest text-neutral-300 sm:text-sm">
          天
        </span>
      </div>

      {/* 雙層沉浸式倒數 — 第二層：小時、分鐘、秒數統一基準線與下方單位 */}
      <div className="mt-5 grid max-w-full grid-cols-[auto_auto_auto] items-baseline justify-center gap-x-6 gap-y-1 min-[390px]:gap-x-8 sm:mt-6 sm:gap-x-10">
        <span className="font-display min-w-[2ch] text-center text-[34px] font-bold leading-[0.88] tracking-tight text-white min-[390px]:text-[40px] sm:text-[46px]">
          {String(hours).padStart(2, '0')}
        </span>
        <span className="font-display min-w-[2ch] text-center text-[34px] font-bold leading-[0.88] tracking-tight text-white min-[390px]:text-[40px] sm:text-[46px]">
          {String(minutes).padStart(2, '0')}
        </span>
        <span className="font-display min-w-[2ch] text-center text-[26px] font-semibold leading-[0.88] tracking-tight text-neutral-400 min-[390px]:text-[28px] sm:text-[32px]">
          {String(seconds).padStart(2, '0')}
        </span>

        <span className="text-center text-[11px] font-medium text-neutral-400 sm:text-xs">
          時
        </span>
        <span className="text-center text-[11px] font-medium text-neutral-400 sm:text-xs">
          分
        </span>
        <span className="text-center text-[11px] font-medium text-neutral-500 sm:text-xs">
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
          'linear-gradient(165deg, #10241D 0%, #151F1B 48%, #141514 100%)',
        horizonGlow:
          'radial-gradient(ellipse 72% 52% at 74% 16%, rgba(255, 128, 64, 0.18) 0%, rgba(8, 125, 92, 0.18) 46%, transparent 80%)',
        fadeColor: '#141514',
        accentTint: '#34D399',
      };
    case 'marathon':
      return {
        bgStyle:
          'linear-gradient(165deg, #101A30 0%, #141A26 48%, #141517 100%)',
        horizonGlow:
          'radial-gradient(ellipse 72% 52% at 74% 16%, rgba(255, 110, 48, 0.16) 0%, rgba(37, 99, 235, 0.20) 48%, transparent 80%)',
        fadeColor: '#141517',
        accentTint: '#60A5FA',
      };
    case 'harco':
      return {
        bgStyle:
          'linear-gradient(165deg, #241910 0%, #1B1612 48%, #141414 100%)',
        horizonGlow:
          'radial-gradient(ellipse 72% 52% at 74% 16%, rgba(255, 80, 0, 0.22) 0%, rgba(166, 106, 33, 0.18) 48%, transparent 80%)',
        fadeColor: '#141414',
        accentTint: '#F59E0B',
      };
    case 'swimming':
      return {
        bgStyle:
          'linear-gradient(165deg, #0C222E 0%, #121E25 48%, #141618 100%)',
        horizonGlow:
          'radial-gradient(ellipse 72% 52% at 74% 16%, rgba(56, 189, 248, 0.20) 0%, rgba(2, 132, 199, 0.16) 48%, transparent 80%)',
        fadeColor: '#141618',
        accentTint: '#38BDF8',
      };
    default:
      return {
        bgStyle:
          'linear-gradient(165deg, #201C19 0%, #181716 48%, #141414 100%)',
        horizonGlow:
          'radial-gradient(ellipse 72% 52% at 74% 16%, rgba(255, 80, 0, 0.18) 0%, transparent 78%)',
        fadeColor: '#141414',
        accentTint: '#FB923C',
      };
  }
}

/**
 * 全高無縫融合之運動分類品牌主視覺（底部以漸層自然消融，無任何水平切斷線）
 */
function SportBackdropArtwork({
  sportKey,
  horizonGlow,
  fadeColor,
}: {
  sportKey: SportVisualMeta['key'];
  horizonGlow: string;
  fadeColor: string;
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
          viewBox="0 0 420 420"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full text-white"
        >
          <path
            d="M0 240 C60 210, 108 172, 168 188 C228 204, 268 112, 326 120 C366 126, 392 158, 420 144 L420 420 L0 420 Z"
            fill="currentColor"
            opacity="0.028"
          />
          <path
            d="M0 296 C88 260, 152 198, 224 218 C286 235, 328 176, 378 190 C398 196, 412 208, 420 218 L420 420 L0 420 Z"
            fill="currentColor"
            opacity="0.024"
          />
          <path
            d="M0 240 C60 210, 108 172, 168 188 C228 204, 268 112, 326 120 C366 126, 392 158, 420 144"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.09"
          />
        </svg>
      )}

      {sportKey === 'marathon' && (
        <svg
          viewBox="0 0 420 420"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full text-white"
        >
          <path
            d="M36 420 C145 268, 265 152, 420 68"
            stroke="currentColor"
            strokeWidth="1.8"
            opacity="0.07"
          />
          <path
            d="M90 420 C188 286, 294 180, 420 106"
            stroke="currentColor"
            strokeWidth="1.4"
            opacity="0.05"
          />
          <path
            d="M144 420 C230 306, 322 212, 420 148"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="8 8"
            opacity="0.075"
          />
        </svg>
      )}

      {sportKey === 'harco' && (
        <svg
          viewBox="0 0 420 420"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full text-white"
        >
          <path
            d="M196 20 L292 180 L196 340"
            stroke="currentColor"
            strokeWidth="16"
            opacity="0.022"
          />
          <path
            d="M256 20 L352 180 L256 340"
            stroke="currentColor"
            strokeWidth="12"
            opacity="0.032"
          />
          <path
            d="M312 20 L408 180 L312 340"
            stroke="currentColor"
            strokeWidth="9"
            opacity="0.04"
          />
        </svg>
      )}

      {sportKey === 'swimming' && (
        <svg
          viewBox="0 0 420 420"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full text-white"
        >
          <path
            d="M0 176 C68 152, 136 198, 208 174 C280 150, 348 194, 420 168 L420 420 L0 420 Z"
            fill="currentColor"
            opacity="0.025"
          />
          <path
            d="M0 218 C72 194, 146 238, 218 214 C290 190, 356 230, 420 208"
            stroke="currentColor"
            strokeWidth="1.3"
            opacity="0.07"
          />
          <path
            d="M0 264 C78 242, 154 282, 232 258 C304 236, 362 270, 420 250"
            stroke="currentColor"
            strokeWidth="1.1"
            opacity="0.045"
          />
        </svg>
      )}

      {(sportKey === 'weight' || sportKey === 'other') && (
        <svg
          viewBox="0 0 420 420"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full text-white"
        >
          <circle
            cx="336"
            cy="110"
            r="116"
            stroke="currentColor"
            strokeWidth="1.4"
            opacity="0.07"
          />
          <circle
            cx="336"
            cy="110"
            r="72"
            stroke="currentColor"
            strokeWidth="1.4"
            opacity="0.10"
          />
        </svg>
      )}

      {/* 底部柔和漸層遮罩，讓插畫自然消融至深色卡片底部 */}
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{
          background: `linear-gradient(to bottom, transparent 0%, ${fadeColor}CC 65%, ${fadeColor} 100%)`,
        }}
      />
    </div>
  );
}

export function CountdownCard({
  activity,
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

  // 嚴格依「自己 / 其他朋友 / 實際同行人數」呈現誠實陪伴文案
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
      aria-label="下一場挑戰倒數"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ background: theme.bgStyle }}
      className="relative flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-[16px] text-white lg:max-h-[600px]"
    >
      <SportBackdropArtwork
        sportKey={sport.key}
        horizonGlow={theme.horizonGlow}
        fadeColor={theme.fadeColor}
      />

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-6 p-5 sm:p-7">
        {/* 1. 上方區：活動分類、名稱、日期及地點 */}
        <div className="shrink-0">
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

          {/* 活動名稱、出發日期與地點 */}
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
          </button>
        </div>

        {/* 2. 中央區：大型雙層即時倒數作為整張卡片的視覺焦點 */}
        <button
          type="button"
          onClick={() => onOpenDetail(activity)}
          aria-label={`查看 ${activity.title} 詳細資料與倒數`}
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

        {/* 3. 下方區：朋友參與陪伴資訊 ＋ 均衡並排之操作列 */}
        <div className="shrink-0 space-y-3.5">
          <div className="flex items-center gap-2.5">
            {goingUids.length > 0 && (
              <div className="flex shrink-0 -space-x-2">
                {goingUids.slice(0, 5).map((uid) => (
                  <UserAvatar
                    key={uid}
                    user={usersById[uid]}
                    size="sm"
                    className="ring-2 ring-[#141514]"
                  />
                ))}
                {goingUids.length > 5 && (
                  <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold text-white ring-2 ring-[#141514]">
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
      </div>
    </section>
  );
}
