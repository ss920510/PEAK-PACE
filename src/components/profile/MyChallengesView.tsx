import { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  ChevronDown,
  Footprints,
  MapPin,
  MessageSquare,
  Mountain,
  RotateCcw,
  Settings2,
  Trophy,
  UserPlus,
} from 'lucide-react';
import {
  SPORT_CATEGORIES,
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
  isPastActivity,
} from '../../lib/dateUtils';
import { getSportVisualMeta, isBaiyueActivity } from '../../lib/sportMeta';
import type { CategoryFilterValue } from '../activities/CategoryFilter';
import { BaiyueChecklistModal } from './BaiyueChecklistModal';
import { WorldMajorsModal } from './WorldMajorsModal';
import { UserAvatar } from './UserAvatar';
import { AchievementCard } from '../ui/AchievementCard';
import { ProgressIndicator } from '../ui/ProgressIndicator';
import { EventCategoryLabel } from '../ui/EventCategoryLabel';
import { ParticipationStatus } from '../ui/ParticipationStatus';
import { EmptyState } from '../ui/EmptyState';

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

type ProfileSectionTab = 'upcoming' | 'completed';

const MAJOR_CITY_CODES: Record<string, { code: string; shortName: string }> = {
  'major-tokyo': { code: 'TYO', shortName: '東京' },
  'major-boston': { code: 'BOS', shortName: '波士頓' },
  'major-london': { code: 'LDN', shortName: '倫敦' },
  'major-sydney': { code: 'SYD', shortName: '雪梨' },
  'major-berlin': { code: 'BER', shortName: '柏林' },
  'major-chicago': { code: 'CHI', shortName: '芝加哥' },
  'major-nyc': { code: 'NYC', shortName: '紐約' },
};

const SPORT_FILTER_OPTIONS: Array<{
  value: CategoryFilterValue;
  label: string;
}> = [
  { value: 'all', label: '全部運動' },
  ...(
    ['marathon', 'hiking', 'harco', 'weight', 'other'] as SportCategory[]
  ).map((key) => ({
    value: key,
    label: key === 'hiking' ? '登山' : SPORT_CATEGORIES[key].label,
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
  const [activeSection, setActiveSection] =
    useState<ProfileSectionTab>('upcoming');
  const [baiyueModalOpen, setBaiyueModalOpen] = useState(false);
  const [majorsModalOpen, setMajorsModalOpen] = useState(false);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);

  // 「完成紀錄」篩選條件
  const [completedCategory, setCompletedCategory] =
    useState<CategoryFilterValue>('all');
  const [completedYear, setCompletedYear] = useState<'all' | number>('all');

  const buckets = useMemo(() => {
    const upcoming: Activity[] = [];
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
      if (act.status === 'cancelled' || isPastActivity(act.eventDate)) continue;

      if (myStatus === 'going' || myStatus === 'maybe') {
        upcoming.push(act);
      }
    }

    // 衝了排在再看看前面，同狀態依日期先後
    upcoming.sort((a, b) => {
      const aGoing = a.rsvps[profile.uid]?.status === 'going' ? 0 : 1;
      const bGoing = b.rsvps[profile.uid]?.status === 'going' ? 0 : 1;
      if (aGoing !== bGoing) return aGoing - bGoing;
      return a.eventDate.getTime() - b.eventDate.getTime();
    });

    completed.sort((a, b) => b.eventDate.getTime() - a.eventDate.getTime());

    const goingCount = upcoming.filter(
      (a) => a.rsvps[profile.uid]?.status === 'going'
    ).length;

    return { upcoming, completed, goingCount };
  }, [activities, profile.uid]);

  // 嚴格只計入已完登且為「百岳」的活動（一般登山活動不自動計入百岳）
  const linkedBaiyueIds = useMemo(() => {
    const set = new Set<string>();
    for (const act of buckets.completed) {
      if (isBaiyueActivity(act) && act.peakInfo) {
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

  const completedMajorsMap = profile.completedMajors ?? {};

  const completedMajorsCount = useMemo(() => {
    let count = 0;
    for (const major of WORLD_MARATHON_MAJORS) {
      if (completedMajorsMap[major.id]) count += 1;
    }
    return count;
  }, [completedMajorsMap]);

  // 待本人回覆的「已完賽同行邀請」
  const pendingInvites = useMemo(() => {
    return activities.filter(
      (act) =>
        act.completed &&
        act.rsvps[profile.uid]?.status !== 'going' &&
        act.completionInvites?.[profile.uid]?.status === 'pending'
    );
  }, [activities, profile.uid]);

  const completedAvailableYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const set = new Set<number>([currentYear]);
    for (const act of buckets.completed) {
      const y = act.eventDate.getFullYear();
      if (y <= currentYear) set.add(y);
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [buckets.completed]);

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

  // 依真實喜好或完賽類型組合運動身份描述
  const athleteIdentity = useMemo(() => {
    if (profile.favSports && profile.favSports.length > 0) {
      return profile.favSports
        .slice(0, 3)
        .map((s) => (s === 'hiking' ? '登山' : SPORT_CATEGORIES[s].label))
        .join(' · ');
    }
    return 'PEAK & PACE 挑戰成員';
  }, [profile.favSports]);

  // 百岳 10 階段里程碑（每 10 座一格）
  const baiyueDeciles = Array.from({ length: 10 }, (_, idx) => {
    const threshold = (idx + 1) * 10;
    const prevThreshold = idx * 10;
    const fill = Math.max(
      0,
      Math.min(1, (completedBaiyueCount - prevThreshold) / 10)
    );
    return { threshold, fill };
  });

  return (
    <div className="mx-auto max-w-[920px] space-y-6">
      {/* 1. 個人運動身份與核心數據卡片 */}
      <section className="rounded-[16px] bg-[var(--color-bg-card)] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <UserAvatar user={profile} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-[var(--color-text-primary)] sm:text-xl">
                {profile.displayName}
              </h2>
              <p className="mt-0.5 truncate text-xs font-medium text-[var(--color-text-secondary)]">
                {athleteIdentity}
              </p>
            </div>
          </div>

          {/* 降低視覺權重的個人設定入口 */}
          <button
            type="button"
            onClick={onEditProfile}
            aria-label="編輯個人資料與設定"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
          >
            <Settings2 className="h-4 w-4" strokeWidth={1.9} />
            <span>設定</span>
          </button>
        </div>

        {/* 三欄運動核心數據（單一呈現，不與下方分頁重複） */}
        <div className="mt-5 grid grid-cols-3 gap-2 rounded-[12px] bg-[var(--color-bg-page)] p-3">
          <div className="flex flex-col items-center justify-center py-1 text-center">
            <span className="font-display text-3xl font-bold leading-none text-[var(--color-text-primary)]">
              {buckets.completed.length}
            </span>
            <span className="mt-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
              已完成挑戰
            </span>
          </div>

          <div className="flex flex-col items-center justify-center border-x border-[var(--color-border)] py-1 text-center">
            <span className="font-display text-3xl font-bold leading-none text-[var(--color-brand-accessible)]">
              {buckets.goingCount}
            </span>
            <span className="mt-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
              確定開衝
            </span>
          </div>

          <div className="flex flex-col items-center justify-center py-1 text-center">
            <span className="font-display text-3xl font-bold leading-none text-[var(--cat-hiking-text)]">
              {completedBaiyueCount}
            </span>
            <span className="mt-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
              百岳完登
            </span>
          </div>
        </div>
      </section>

      {/* 2. 待回覆的完賽同行邀請通知 */}
      {pendingInvites.length > 0 && (
        <section aria-label="待確認的完賽同行邀請" className="space-y-3">
          {pendingInvites.map((act) => {
            const invite = act.completionInvites?.[profile.uid];
            const inviter = invite?.invitedBy
              ? usersById[invite.invitedBy]
              : usersById[act.createdBy];
            const isBusy = busyInviteId === act.id;

            return (
              <div
                key={`inv-${act.id}`}
                className="rounded-[12px] border-l-4 border-l-[var(--color-brand)] bg-[var(--color-bg-card)] p-4"
              >
                <p className="text-xs font-semibold text-[var(--color-brand-accessible)]">
                  {inviter?.displayName || '夥伴'} 邀請你加入共同完賽紀錄
                </p>
                <h3 className="mt-1 text-sm font-bold text-[var(--color-text-primary)]">
                  {act.title}
                </h3>
                <p className="tabular-nums mt-0.5 text-xs text-[var(--color-text-secondary)]">
                  {formatActivityDateRange(act.eventDate, act.endDate, true)}
                  {act.location ? ` · ${act.location}` : ''}
                </p>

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
                    className="min-h-[44px] flex-1 rounded-[10px] bg-[var(--status-success)] px-3 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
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
                    className="min-h-[44px] rounded-[10px] border border-[var(--color-border)] bg-white px-4 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)] disabled:opacity-50"
                  >
                    略過
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 3. 專屬運動成就里程碑：台灣百岳 ＋ 世界七大馬 */}
      <section aria-label="個人成就里程碑" className="space-y-3">
        <h3 className="px-0.5 text-sm font-bold text-[var(--color-text-primary)]">
          運動成就
        </h3>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {/* 台灣百岳專屬成就卡片（環形進度 ＋ 10 階段海拔里程碑格） */}
          <AchievementCard
            title="台灣百岳挑戰"
            subtitle="僅計入百岳名單，不含一般郊山"
            count={completedBaiyueCount}
            total={TAIWAN_BAIYUE.length}
            unit="座"
            accentColor="#087D5C"
            icon={Mountain}
            onClick={() => setBaiyueModalOpen(true)}
          >
            <div className="flex items-center gap-4">
              <ProgressIndicator
                value={completedBaiyueCount}
                max={TAIWAN_BAIYUE.length}
                color="#087D5C"
                variant="ring"
                size="md"
                label="台灣百岳完成度"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="grid grid-cols-10 gap-1">
                  {baiyueDeciles.map((seg) => (
                    <div
                      key={seg.threshold}
                      title={`${seg.threshold} 座里程碑`}
                      className="h-5 overflow-hidden rounded-[4px] bg-[var(--color-bg-page)]"
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.round(seg.fill * 100)}%`,
                          backgroundColor: '#087D5C',
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="tabular-nums flex items-center justify-between text-[11px] text-[var(--color-text-secondary)]">
                  <span>點擊檢視與勾選百岳清單</span>
                  <span className="font-semibold text-[var(--cat-hiking-text)]">
                    剩餘 {TAIWAN_BAIYUE.length - completedBaiyueCount} 座
                  </span>
                </div>
              </div>
            </div>
          </AchievementCard>

          {/* 世界七大馬城市獎章收藏卡片 */}
          <AchievementCard
            title="世界七大馬拉松"
            subtitle="World Marathon Majors 城市獎章"
            count={completedMajorsCount}
            total={WORLD_MARATHON_MAJORS.length}
            unit="星"
            accentColor="#2563EB"
            icon={Footprints}
            onClick={() => setMajorsModalOpen(true)}
          >
            <div className="grid grid-cols-7 gap-1.5">
              {WORLD_MARATHON_MAJORS.map((major) => {
                const record = completedMajorsMap[major.id];
                const unlocked = Boolean(record);
                const city = MAJOR_CITY_CODES[major.id] ?? {
                  code: major.name.slice(0, 2),
                  shortName: major.name.slice(0, 2),
                };

                return (
                  <div
                    key={major.id}
                    title={`${major.name}${unlocked ? '（已完成）' : '（未解鎖）'}`}
                    className={`flex flex-col items-center justify-center rounded-[10px] py-2 text-center transition ${
                      unlocked
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <span className="font-display text-xs font-bold leading-none tracking-wide">
                      {city.code}
                    </span>
                    <span
                      className={`mt-1 whitespace-nowrap text-[9px] leading-none ${
                        unlocked ? 'text-blue-100' : 'text-[var(--color-text-secondary)]'
                      }`}
                    >
                      {unlocked ? (
                        <Check className="mx-auto h-3 w-3" strokeWidth={3} />
                      ) : (
                        city.shortName
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </AchievementCard>
        </div>
      </section>

      {/* 4. 個人行程與完成紀錄（精簡二段切換，不重複「衝了」頁籤） */}
      <section aria-label="個人挑戰與完成紀錄" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="切換即將參與與完成紀錄"
            className="inline-flex rounded-[10px] bg-[var(--color-bg-subtle)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'upcoming'}
              onClick={() => setActiveSection('upcoming')}
              className={`tabular-nums min-h-[38px] rounded-[8px] px-4 text-xs font-semibold transition ${
                activeSection === 'upcoming'
                  ? 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] shadow-sm'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              即將行程 ({buckets.upcoming.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'completed'}
              onClick={() => setActiveSection('completed')}
              className={`tabular-nums min-h-[38px] rounded-[8px] px-4 text-xs font-semibold transition ${
                activeSection === 'completed'
                  ? 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] shadow-sm'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              完成紀錄 ({buckets.completed.length})
            </button>
          </div>
        </div>

        {/* A. 即將參與清單 */}
        {activeSection === 'upcoming' && (
          <>
            {buckets.upcoming.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="目前尚未加入即將到來的挑戰"
                description="前往「挑戰」或「活動」表態參與，行程會自動整理在這裡。"
              />
            ) : (
              <div className="space-y-3">
                {buckets.upcoming.map((act) => {
                  const myStatus = act.rsvps[profile.uid]?.status;

                  return (
                    <article
                      key={act.id}
                      onClick={() => onOpenDiscussion(act)}
                      className="cursor-pointer rounded-[12px] bg-[var(--color-bg-card)] p-4 transition hover:bg-neutral-50/80"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <EventCategoryLabel
                            category={act.category}
                            customSportName={act.customSportName}
                            title={act.title}
                            variant="dot"
                          />
                          <h4 className="mt-1 truncate text-base font-bold text-[var(--color-text-primary)]">
                            {act.title}
                          </h4>
                          <div className="tabular-nums mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[var(--color-text-secondary)]">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 shrink-0" />
                              {formatActivityDateRange(
                                act.eventDate,
                                act.endDate,
                                true
                              )}
                            </span>
                            {act.location && (
                              <span className="inline-flex min-w-0 items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{act.location}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenDiscussion(act);
                            }}
                            aria-label={`進入 ${act.title} 討論串`}
                            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[10px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
                          >
                            <MessageSquare className="h-4 w-4" strokeWidth={1.9} />
                          </button>

                          <ParticipationStatus
                            currentStatus={myStatus}
                            disabled={busyRsvpId === act.id}
                            mode="compact"
                            onSelect={(status) => onSelectRsvp(act.id, status)}
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* B. 完成紀錄時間軸 */}
        {activeSection === 'completed' && (
          <div className="space-y-4">
            {/* 精簡篩選列 */}
            {buckets.completed.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <select
                      aria-label="篩選完賽運動類型"
                      value={completedCategory}
                      onChange={(e) =>
                        setCompletedCategory(
                          e.target.value as CategoryFilterValue
                        )
                      }
                      className="h-10 appearance-none rounded-[10px] bg-[var(--color-bg-card)] pl-3 pr-8 text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none"
                    >
                      {SPORT_FILTER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-secondary)]" />
                  </div>

                  <div className="relative">
                    <select
                      aria-label="篩選完賽年份"
                      value={
                        completedYear === 'all' ? 'all' : String(completedYear)
                      }
                      onChange={(e) =>
                        setCompletedYear(
                          e.target.value === 'all'
                            ? 'all'
                            : Number(e.target.value)
                        )
                      }
                      className="tabular-nums h-10 appearance-none rounded-[10px] bg-[var(--color-bg-card)] pl-3 pr-8 text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none"
                    >
                      <option value="all">全部年份</option>
                      {completedAvailableYears.map((yr) => (
                        <option key={yr} value={String(yr)}>
                          {yr} 年
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-secondary)]" />
                  </div>

                  {hasCompletedFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setCompletedCategory('all');
                        setCompletedYear('all');
                      }}
                      className="inline-flex h-10 items-center gap-1 rounded-[10px] px-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      重設
                    </button>
                  )}
                </div>

                <span className="tabular-nums text-xs font-medium text-[var(--color-text-secondary)]">
                  共 {filteredCompleted.length} 筆
                </span>
              </div>
            )}

            {filteredCompleted.length === 0 ? (
              <EmptyState
                icon={Trophy}
                title={
                  hasCompletedFilter
                    ? '沒有符合篩選條件的完成紀錄'
                    : '尚無個人完成紀錄'
                }
                description={
                  hasCompletedFilter
                    ? '清除運動類型或年份篩選即可查看全部紀錄。'
                    : '完成每一場比賽或百岳後標記完賽，將在此累積你的運動里程碑。'
                }
              />
            ) : (
              <ol className="relative space-y-3 pl-5 before:absolute before:bottom-3 before:left-[7px] before:top-3 before:w-[2px] before:bg-[var(--color-border)]">
                {filteredCompleted.map((act) => {
                  const sport = getSportVisualMeta(
                    act.category,
                    act.customSportName,
                    act.title
                  );
                  const isBaiyue = isBaiyueActivity(act);

                  return (
                    <li key={act.id} className="relative">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: sport.accentColor }}
                        className="absolute -left-5 top-5 h-3.5 w-3.5 rounded-full ring-4 ring-[var(--color-bg-page)]"
                      />

                      <article
                        onClick={() => onOpenDiscussion(act)}
                        className="cursor-pointer rounded-[12px] bg-[var(--color-bg-card)] p-4 transition hover:bg-neutral-50/80"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="tabular-nums text-xs font-semibold text-[var(--color-text-secondary)]">
                                {formatDateOnly(act.completedAt ?? act.eventDate)}
                              </span>
                              <EventCategoryLabel
                                category={act.category}
                                customSportName={act.customSportName}
                                title={act.title}
                                variant="dot"
                              />
                              {isBaiyue && (
                                <span className="rounded-[5px] bg-[var(--cat-hiking-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--cat-hiking-text)]">
                                  百岳計入
                                </span>
                              )}
                            </div>

                            <h4 className="mt-1 text-base font-bold text-[var(--color-text-primary)]">
                              {act.title}
                            </h4>

                            {act.location && (
                              <p className="mt-0.5 truncate text-xs text-[var(--color-text-secondary)]">
                                {act.location}
                              </p>
                            )}

                            {act.completionNote && (
                              <div className="mt-2 inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--status-success-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success)]">
                                <Award className="h-3.5 w-3.5 shrink-0" />
                                <span>{act.completionNote}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenInviteCompanion(act);
                              }}
                              aria-label={`邀請朋友加入 ${act.title} 共同完賽`}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] bg-[var(--color-bg-page)] px-2.5 text-xs font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-subtle)]"
                            >
                              <UserPlus className="h-3.5 w-3.5 shrink-0" />
                              <span className="hidden sm:inline">邀請同行</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </section>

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
