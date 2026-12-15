import { useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Flag,
  Footprints,
  MapPin,
  MessageSquare,
  Mountain,
  Pencil,
  RotateCcw,
  UserPlus,
} from 'lucide-react';
import {
  RSVP_META,
  SPORT_CATEGORIES,
  getActivityCategoryDisplayName,
  type Activity,
  type CompletedBaiyueEntry,
  type CompletedMajorEntry,
  type RsvpStatus,
  type SportCategory,
  type UserProfile,
} from '../../types/models';
import {
  TAIWAN_BAIYUE,
  findBaiyueIdByPeakInfo,
} from '../../data/taiwanPeaks';
import { WORLD_MARATHON_MAJORS } from '../../data/worldMajors';
import {
  formatActivityDateRange,
  formatDateOnly,
  getDeadlineCountdown,
  isPastActivity,
} from '../../lib/dateUtils';
import {
  CATEGORY_ICON_MAP,
  type CategoryFilterValue,
} from '../activities/CategoryFilter';
import { RsvpSelector } from '../activities/RsvpSelector';
import { BaiyueChecklistModal } from './BaiyueChecklistModal';
import { WorldMajorsModal } from './WorldMajorsModal';
import { UserAvatar } from './UserAvatar';

interface MyChallengesViewProps {
  profile: UserProfile;
  usersById: Record<string, UserProfile>;
  activities: Activity[];
  busyRsvpId: string | null;
  onEditProfile: () => void;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onOpenInviteCompanion: (activity: Activity) => void;
  onRespondCompletionInvite: (
    activityId: string,
    accept: boolean
  ) => Promise<void>;
  onUpdateCompletedBaiyue: (
    nextMap: Record<string, CompletedBaiyueEntry>
  ) => Promise<void>;
  onUpdateCompletedMajors: (
    nextMap: Record<string, CompletedMajorEntry>
  ) => Promise<void>;
}

type MySegment = 'going' | 'maybe' | 'completed';

const SPORT_FILTER_OPTIONS: Array<{
  value: CategoryFilterValue;
  label: string;
}> = [
  { value: 'all', label: '全部運動' },
  ...(
    ['marathon', 'hiking', 'harco', 'weight', 'other'] as SportCategory[]
  ).map((key) => ({
    value: key,
    label: SPORT_CATEGORIES[key].label,
  })),
];

export function MyChallengesView({
  profile,
  usersById,
  activities,
  busyRsvpId,
  onEditProfile,
  onSelectRsvp,
  onOpenDiscussion,
  onOpenInviteCompanion,
  onRespondCompletionInvite,
  onUpdateCompletedBaiyue,
  onUpdateCompletedMajors,
}: MyChallengesViewProps) {
  const [segment, setSegment] = useState<MySegment>('going');
  const listSectionRef = useRef<HTMLDivElement | null>(null);

  const jumpToSegment = (nextSegment: MySegment) => {
    setSegment(nextSegment);
    requestAnimationFrame(() => {
      listSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };
  const [baiyueModalOpen, setBaiyueModalOpen] = useState(false);
  const [majorsModalOpen, setMajorsModalOpen] = useState(false);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);

  // 「已完賽」分頁專用篩選條件
  const [completedCategory, setCompletedCategory] =
    useState<CategoryFilterValue>('all');
  const [completedYear, setCompletedYear] = useState<'all' | number>('all');

  const buckets = useMemo(() => {
    const going: Activity[] = [];
    const maybe: Activity[] = [];
    const completed: Activity[] = [];

    const sorted = [...activities].sort(
      (a, b) => a.eventDate.getTime() - b.eventDate.getTime()
    );

    for (const act of sorted) {
      const myStatus = act.rsvps[profile.uid]?.status;
      if (act.completed) {
        if (myStatus === 'going') {
          completed.push(act);
        }
        continue;
      }
      if (isPastActivity(act.eventDate)) continue;

      if (myStatus === 'going') {
        going.push(act);
      } else if (myStatus === 'maybe') {
        maybe.push(act);
      }
    }

    completed.sort((a, b) => b.eventDate.getTime() - a.eventDate.getTime());

    return { going, maybe, completed };
  }, [activities, profile.uid]);

  // 連動活動中已標記完登的百岳 ID
  const linkedBaiyueIds = useMemo(() => {
    const set = new Set<string>();
    for (const act of buckets.completed) {
      if (act.category === 'hiking' && act.peakInfo?.group === 'baiyue') {
        const id = findBaiyueIdByPeakInfo(act.peakInfo);
        if (id) set.add(id);
      }
    }
    return set;
  }, [buckets.completed]);

  const completedBaiyueMap = profile.completedBaiyue ?? {};

  const completedBaiyueCount = useMemo(() => {
    let count = 0;
    for (const peak of TAIWAN_BAIYUE) {
      if (completedBaiyueMap[peak.id] || linkedBaiyueIds.has(peak.id)) {
        count += 1;
      }
    }
    return count;
  }, [completedBaiyueMap, linkedBaiyueIds]);

  const baiyuePercent = Math.round(
    (completedBaiyueCount / TAIWAN_BAIYUE.length) * 100
  );

  const completedMajorsMap = profile.completedMajors ?? {};

  const completedMajorsCount = useMemo(() => {
    let count = 0;
    for (const major of WORLD_MARATHON_MAJORS) {
      if (completedMajorsMap[major.id]) count += 1;
    }
    return count;
  }, [completedMajorsMap]);

  const majorsPercent = Math.round(
    (completedMajorsCount / WORLD_MARATHON_MAJORS.length) * 100
  );

  // 待本人回覆的「已完賽同行邀請」
  const pendingInvites = useMemo(() => {
    return activities.filter(
      (act) =>
        act.completed &&
        act.rsvps[profile.uid]?.status !== 'going' &&
        act.completionInvites?.[profile.uid]?.status === 'pending'
    );
  }, [activities, profile.uid]);

  // 已完賽可選年份（嚴格不可超過今年）
  const completedAvailableYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const set = new Set<number>([currentYear]);
    for (const act of buckets.completed) {
      const y = act.eventDate.getFullYear();
      if (y <= currentYear) {
        set.add(y);
      }
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [buckets.completed]);

  // 套用「已完賽」篩選條件
  const filteredCompleted = useMemo(() => {
    return buckets.completed.filter((act) => {
      if (completedCategory !== 'all' && act.category !== completedCategory) {
        return false;
      }
      if (
        completedYear !== 'all' &&
        act.eventDate.getFullYear() !== completedYear
      ) {
        return false;
      }
      return true;
    });
  }, [buckets.completed, completedCategory, completedYear]);

  const hasCompletedFilter =
    completedCategory !== 'all' || completedYear !== 'all';

  const activeList =
    segment === 'completed' ? filteredCompleted : buckets[segment];

  return (
    <div className="mx-auto max-w-[920px] space-y-3.5">
      {/* 個人資料與個人戰績卡片 */}
      <section className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar user={profile} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-[var(--text-primary)]">
                {profile.displayName}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                個人挑戰清單與完賽紀錄
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#D4D4D8] hover:bg-[var(--bg-page)]"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>編輯資料</span>
          </button>
        </div>

        {/* 個人成就統計列（點擊直接切換並定位至對應列表） */}
        <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => jumpToSegment('going')}
            className={`px-4 py-3 text-left transition ${
              segment === 'going'
                ? 'bg-[var(--bg-page)]'
                : 'hover:bg-[var(--bg-page)]/70'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-xs font-medium text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Flag className="h-3.5 w-3.5 text-[var(--accent-track)]" />
                <span>即將開衝</span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            </div>
            <p className="tabular-nums mt-0.5 text-xl font-bold text-[var(--text-primary)]">
              {buckets.going.length}
              <span className="ml-1 text-xs font-medium text-[var(--text-secondary)]">
                場
              </span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => jumpToSegment('completed')}
            className={`px-4 py-3 text-left transition ${
              segment === 'completed'
                ? 'bg-[var(--bg-page)]'
                : 'hover:bg-[var(--bg-page)]/70'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-xs font-medium text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-[var(--cat-hiking-text)]" />
                <span>我已完賽</span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            </div>
            <p className="tabular-nums mt-0.5 text-xl font-bold text-[var(--cat-hiking-text)]">
              {buckets.completed.length}
              <span className="ml-1 text-xs font-medium text-[var(--text-secondary)]">
                場
              </span>
            </p>
          </button>
        </div>
      </section>

      {/* 台灣百岳 ＋ 世界七大馬 雙欄並排進度卡片 */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setBaiyueModalOpen(true)}
          className="flex flex-col justify-between rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-left transition hover:border-[#D4D4D8] sm:p-3.5"
        >
          <div className="flex items-center justify-between gap-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <Mountain
                className="h-4 w-4 shrink-0 text-[#047857]"
                strokeWidth={2}
              />
              <span className="truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                台灣百岳
              </span>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          </div>

          <div className="mt-2.5">
            <div className="tabular-nums flex items-baseline justify-between gap-1">
              <span className="text-sm font-bold text-[#047857] sm:text-base">
                {completedBaiyueCount} / 100 座
              </span>
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                {baiyuePercent}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                style={{ width: `${baiyuePercent}%` }}
                className="h-full bg-[#047857] transition-all"
              />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMajorsModalOpen(true)}
          className="flex flex-col justify-between rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-left transition hover:border-[#D4D4D8] sm:p-3.5"
        >
          <div className="flex items-center justify-between gap-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <Footprints
                className="h-4 w-4 shrink-0 text-[var(--cat-marathon-text)]"
                strokeWidth={2}
              />
              <span className="truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                世界七大馬
              </span>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          </div>

          <div className="mt-2.5">
            <div className="tabular-nums flex items-baseline justify-between gap-1">
              <span className="text-sm font-bold text-[var(--cat-marathon-text)] sm:text-base">
                {completedMajorsCount} / 7 場
              </span>
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                {majorsPercent}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                style={{ width: `${majorsPercent}%` }}
                className="h-full bg-[var(--cat-marathon-text)] transition-all"
              />
            </div>
          </div>
        </button>
      </div>

      {/* 待回覆的完賽同行邀請通知卡片 */}
      {pendingInvites.length > 0 && (
        <section
          aria-label="待確認的完賽同行邀請"
          className="space-y-2"
        >
          {pendingInvites.map((act) => {
            const invite = act.completionInvites?.[profile.uid];
            const inviter = invite?.invitedBy
              ? usersById[invite.invitedBy]
              : usersById[act.createdBy];
            const isBusy = busyInviteId === act.id;

            return (
              <div
                key={`inv-${act.id}`}
                className="rounded-[8px] border border-[var(--border-subtle)] border-l-4 border-l-[var(--accent-track)] bg-[var(--bg-card)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--accent-track)]">
                      {inviter?.displayName || '夥伴'} 邀請你加入共同完賽紀錄
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                      {act.title}
                    </h3>
                    <p className="tabular-nums mt-0.5 text-xs text-[var(--text-secondary)]">
                      {formatActivityDateRange(act.eventDate, act.endDate, true)}
                      {act.location ? ` · ${act.location}` : ''}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={async () => {
                      setBusyInviteId(act.id);
                      try {
                        await onRespondCompletionInvite(act.id, true);
                      } finally {
                        setBusyInviteId(null);
                      }
                    }}
                    className="min-h-[38px] flex-1 whitespace-nowrap rounded-[8px] bg-[#047857] px-3 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                  >
                    {isBusy ? '同步中…' : '接受並加入完賽'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={async () => {
                      setBusyInviteId(act.id);
                      try {
                        await onRespondCompletionInvite(act.id, false);
                      } finally {
                        setBusyInviteId(null);
                      }
                    }}
                    className="min-h-[38px] whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-4 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)] disabled:opacity-50"
                  >
                    不接受
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 分段切換：我衝了 (N) / 再看看 (N) / 已完賽 (N) */}
      <div
        ref={listSectionRef}
        role="tablist"
        aria-label="個人報名篩選"
        className="grid grid-cols-3 gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1"
      >
        {(
          [
            { key: 'going', label: '我衝了', count: buckets.going.length },
            { key: 'maybe', label: '再看看', count: buckets.maybe.length },
            {
              key: 'completed',
              label: '已完賽',
              count: buckets.completed.length,
            },
          ] as const
        ).map((tab) => {
          const active = segment === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSegment(tab.key)}
              className={`tabular-nums min-h-[38px] whitespace-nowrap rounded-[6px] px-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[var(--text-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* 「已完賽」分頁專用篩選列（運動類型 ＋ 年份 ＋ 符合場數） */}
      {segment === 'completed' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2.5">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[116px] flex-1 sm:flex-none">
              <select
                aria-label="篩選完賽運動類型"
                value={completedCategory}
                onChange={(e) =>
                  setCompletedCategory(e.target.value as CategoryFilterValue)
                }
                style={{ textAlignLast: 'center' }}
                className="h-10 w-full appearance-none rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] py-0 pl-3 pr-7 text-center text-sm font-semibold leading-none text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
              >
                {SPORT_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
                strokeWidth={2}
              />
            </div>

            <div className="relative min-w-[104px] flex-1 sm:flex-none">
              <select
                aria-label="篩選完賽年份"
                value={completedYear === 'all' ? 'all' : String(completedYear)}
                onChange={(e) =>
                  setCompletedYear(
                    e.target.value === 'all' ? 'all' : Number(e.target.value)
                  )
                }
                style={{ textAlignLast: 'center' }}
                className="tabular-nums h-10 w-full appearance-none rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] py-0 pl-3 pr-7 text-center text-sm font-semibold leading-none text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
              >
                <option value="all">全部年份</option>
                {completedAvailableYears.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr} 年
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
                strokeWidth={2}
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="tabular-nums whitespace-nowrap text-xs font-semibold text-[var(--text-secondary)]">
              符合 {filteredCompleted.length} 場
            </span>
            {hasCompletedFilter && (
              <button
                type="button"
                onClick={() => {
                  setCompletedCategory('all');
                  setCompletedYear('all');
                }}
                className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-[6px] border border-[var(--border-subtle)] bg-white px-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-page)]"
              >
                <RotateCcw className="h-3 w-3" />
                重設
              </button>
            )}
          </div>
        </div>
      )}

      {/* 個人活動清單 */}
      {activeList.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-[#D4D4D8] bg-[var(--bg-card)] px-6 py-10 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {segment === 'going'
              ? '目前還沒有標記「衝了」的即將挑戰'
              : segment === 'maybe'
                ? '目前沒有「再看看」的觀望清單'
                : hasCompletedFilter
                  ? '沒有符合此篩選條件的完賽紀錄'
                  : '尚無個人已完賽紀錄'}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {segment === 'completed' && hasCompletedFilter
              ? '可重設運動類型或年份篩選查看全部完賽紀錄。'
              : '前往「活動」或「倒數」點選狀態，就會自動整理在這裡不怕撞期。'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {activeList.map((act) => {
            const catMeta = SPORT_CATEGORIES[act.category];
            const CategoryIcon = CATEGORY_ICON_MAP[act.category];
            const displayCategory = getActivityCategoryDisplayName(
              act.category,
              act.customSportName
            );
            const eventCountdown = getDeadlineCountdown(act.eventDate);
            const deadlineInfo = act.registrationDeadline
              ? getDeadlineCountdown(act.registrationDeadline)
              : null;
            const myStatus = act.rsvps[profile.uid]?.status;

            return (
              <article
                key={act.id}
                onClick={() => onOpenDiscussion(act)}
                className="cursor-pointer rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 transition hover:border-[#D4D4D8]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      style={{
                        backgroundColor: catMeta.bgVar,
                        color: catMeta.textVar,
                      }}
                      className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-semibold"
                    >
                      <CategoryIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{displayCategory}</span>
                    </span>

                    {act.completed ? (
                      <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#047857]/35 bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {act.category === 'hiking' ? '已完登' : '已完賽'}
                      </span>
                    ) : (
                      <span className="tabular-nums rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                        {eventCountdown.label}
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {myStatus && !act.completed && (
                      <span
                        className={`rounded-[6px] px-2 py-0.5 text-[11px] font-semibold ${
                          myStatus === 'going'
                            ? 'bg-[var(--accent-track)] text-white'
                            : 'bg-[var(--text-primary)] text-white'
                        }`}
                      >
                        {RSVP_META[myStatus].label}
                      </span>
                    )}
                    {act.completed && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenInviteCompanion(act);
                        }}
                        className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-[6px] border border-[var(--border-subtle)] bg-white px-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-page)]"
                      >
                        <UserPlus className="h-3 w-3" />
                        邀請朋友
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDiscussion(act);
                      }}
                      className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-[6px] border border-[var(--border-subtle)] bg-white px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <MessageSquare className="h-3 w-3" />
                      討論
                    </button>
                  </div>
                </div>

                <h3 className="mt-2 text-[15px] font-bold text-[var(--text-primary)]">
                  {act.title}
                </h3>

                <div className="tabular-nums mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                    <Calendar className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    {act.completed
                      ? `完賽日 ${formatDateOnly(act.completedAt ?? act.eventDate)}`
                      : formatActivityDateRange(act.eventDate, act.endDate, true)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="truncate">{act.location}</span>
                  </span>
                  {!act.completed &&
                    act.registrationDeadline &&
                    deadlineInfo &&
                    !deadlineInfo.isExpired && (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          deadlineInfo.isUrgent
                            ? 'text-[var(--alert-deadline)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        截止 {formatDateOnly(act.registrationDeadline)}（
                        {deadlineInfo.label}）
                      </span>
                    )}
                </div>

                {act.completed && act.completionNote && (
                  <div className="tabular-nums mt-2 inline-flex items-center gap-1.5 rounded-[6px] border border-[#047857]/20 bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857]">
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span>{act.completionNote}</span>
                  </div>
                )}

                {!act.completed && (
                  <div className="mt-3">
                    <RsvpSelector
                      currentStatus={myStatus}
                      disabled={busyRsvpId === act.id}
                      onSelect={(status) => onSelectRsvp(act.id, status)}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* 台灣百岳 100 座完成清單視窗 */}
      <BaiyueChecklistModal
        open={baiyueModalOpen}
        completedMap={completedBaiyueMap}
        linkedPeakIds={linkedBaiyueIds}
        onClose={() => setBaiyueModalOpen(false)}
        onChangeCompletedMap={onUpdateCompletedBaiyue}
      />

      {/* 世界七大馬完成清單視窗 */}
      <WorldMajorsModal
        open={majorsModalOpen}
        completedMap={completedMajorsMap}
        onClose={() => setMajorsModalOpen(false)}
        onChangeCompletedMap={onUpdateCompletedMajors}
      />
    </div>
  );
}
