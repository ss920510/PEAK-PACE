import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  ChevronDown,
  MapPin,
  Medal,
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
import {
  getSportVisualMeta,
  isActivityRsvpLocked,
  isBaiyueActivity,
  matchesSportFilter,
  type UnifiedCategoryFilterKey,
} from '../../lib/sportMeta';
import { BaiyueChecklistModal } from './BaiyueChecklistModal';
import { WorldMajorsModal } from './WorldMajorsModal';
import { UserAvatar } from './UserAvatar';
import { AchievementCard } from '../ui/AchievementCard';
import { EventCategoryLabel } from '../ui/EventCategoryLabel';
import { MajorCityMedal } from '../ui/MajorCityMedal';
import { ParticipationStatus } from '../ui/ParticipationStatus';
import { EmptyState } from '../ui/EmptyState';

interface MyChallengesViewProps {
  profile: UserProfile;
  usersById: Record<string, UserProfile>;
  activities: Activity[];
  busyRsvpId: string | null;
  initialSection?: 'upcoming' | 'completed';
  onEditProfile: () => void;
  onOpenDetail: (activity: Activity) => void;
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
type UpcomingRsvpFilter = 'all' | 'going' | 'maybe';

const MAJOR_CITY_ZH: Record<string, string> = {
  'major-tokyo': '東京',
  'major-boston': '波士頓',
  'major-london': '倫敦',
  'major-sydney': '雪梨',
  'major-berlin': '柏林',
  'major-chicago': '芝加哥',
  'major-nyc': '紐約',
};

const SPORT_FILTER_OPTIONS: Array<{
  value: UnifiedCategoryFilterKey;
  label: string;
}> = [
  { value: 'all', label: '全部運動' },
  { value: 'marathon', label: SPORT_CATEGORIES.marathon.label },
  { value: 'hiking', label: '登山' },
  { value: 'harco', label: SPORT_CATEGORIES.harco.label },
  { value: 'weight', label: SPORT_CATEGORIES.weight.label },
  { value: 'harco_workout', label: 'HARCO' },
  { value: 'other', label: SPORT_CATEGORIES.other.label },
];

export function MyChallengesView({
  profile,
  usersById,
  activities,
  busyRsvpId,
  initialSection = 'upcoming',
  onEditProfile,
  onOpenDetail,
  onSelectRsvp,
  onOpenDiscussion,
  onOpenInviteCompanion,
  onRespondCompletionInvite,
  onUpdateCompletedBaiyue,
  onUpdateCompletedMajors,
}: MyChallengesViewProps) {
  const [activeSection, setActiveSection] =
    useState<ProfileSectionTab>(initialSection);
  const [upcomingFilter, setUpcomingFilter] =
    useState<UpcomingRsvpFilter>('all');
  const recordsSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setActiveSection(initialSection);
    if (initialSection === 'completed') {
      setUpcomingFilter('all');
    }
  }, [initialSection]);

  const scrollToRecords = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      recordsSectionRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  const handleQuickFilter = (
    targetSection: ProfileSectionTab,
    targetUpcomingFilter: UpcomingRsvpFilter = 'all'
  ) => {
    setActiveSection(targetSection);
    setUpcomingFilter(targetUpcomingFilter);
    scrollToRecords();
  };
  const [baiyueModalOpen, setBaiyueModalOpen] = useState(false);
  const [majorsModalOpen, setMajorsModalOpen] = useState(false);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);

  const [completedCategory, setCompletedCategory] =
    useState<UnifiedCategoryFilterKey>('all');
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
    const maybeCount = upcoming.filter(
      (a) => a.rsvps[profile.uid]?.status === 'maybe'
    ).length;

    return { upcoming, completed, goingCount, maybeCount };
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
      if (!matchesSportFilter(act, completedCategory)) {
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

  const filteredUpcoming = useMemo(() => {
    if (upcomingFilter === 'all') return buckets.upcoming;
    return buckets.upcoming.filter(
      (act) => act.rsvps[profile.uid]?.status === upcomingFilter
    );
  }, [buckets.upcoming, upcomingFilter, profile.uid]);

  const hasCompletedFilter =
    completedCategory !== 'all' || completedYear !== 'all';

  // 運動身份嚴格來自個人設定 favSports，若未設定則從實際參與活動類型推導
  const athleteIdentity = useMemo(() => {
    if (profile.favSports && profile.favSports.length > 0) {
      return profile.favSports
        .slice(0, 3)
        .map((s) => (s === 'hiking' ? '登山' : SPORT_CATEGORIES[s].label))
        .join(' · ');
    }
    const derived = new Set<string>();
    for (const act of [...buckets.upcoming, ...buckets.completed]) {
      const sport = getSportVisualMeta(
        act.category,
        act.customSportName,
        act.title
      );
      derived.add(sport.label);
      if (derived.size >= 3) break;
    }
    return derived.size > 0 ? Array.from(derived).join(' · ') : '團隊成員';
  }, [profile.favSports, buckets.upcoming, buckets.completed]);

  // 百岳 10 階段山岳里程碑（每 10 座點亮一座山峰）
  const baiyueMilestones = Array.from({ length: 10 }, (_, idx) => {
    const threshold = (idx + 1) * 10;
    const unlocked = completedBaiyueCount >= threshold;
    return { threshold, unlocked };
  });

  return (
    <div className="mx-auto max-w-[920px] space-y-5">
      {/* 1. 個人資料與核心數據（不與下方百岳／七大馬成就重複） */}
      <section className="rounded-[12px] bg-[var(--color-bg-card)] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar user={profile} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-[var(--color-text-primary)]">
                {profile.displayName}
              </h2>
              <p className="mt-0.5 truncate text-xs font-medium text-[var(--color-text-secondary)]">
                {athleteIdentity}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEditProfile}
            aria-label="編輯個人資料與設定"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
          >
            <Settings2 className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>設定</span>
          </button>
        </div>

        {/* 三欄可操作統計快速篩選入口（與下方活動紀錄共用狀態並平滑捲動定位） */}
        <div
          role="group"
          aria-label="個人活動快速篩選"
          className="mt-4 grid grid-cols-3 gap-1.5 border-t border-[var(--color-border)] pt-3"
        >
          <button
            type="button"
            aria-pressed={activeSection === 'completed'}
            onClick={() => handleQuickFilter('completed', 'all')}
            className={`group relative flex min-h-[64px] flex-col items-center justify-center rounded-[10px] px-2 py-2 text-center transition active:scale-[0.98] ${
              activeSection === 'completed'
                ? 'bg-[var(--color-bg-page)] ring-1 ring-[var(--color-text-primary)]/20'
                : 'hover:bg-[var(--color-bg-page)]/70'
            }`}
          >
            <span className="font-display text-[28px] font-bold leading-none text-[var(--color-text-primary)]">
              {buckets.completed.length}
            </span>
            <span className="mt-1 text-[11px] font-semibold text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]">
              已完成挑戰
            </span>
            {activeSection === 'completed' && (
              <span
                aria-hidden="true"
                className="absolute bottom-1 h-[2.5px] w-6 rounded-full bg-[var(--color-text-primary)]"
              />
            )}
          </button>

          <button
            type="button"
            aria-pressed={
              activeSection === 'upcoming' && upcomingFilter === 'going'
            }
            onClick={() => handleQuickFilter('upcoming', 'going')}
            className={`group relative flex min-h-[64px] flex-col items-center justify-center rounded-[10px] px-2 py-2 text-center transition active:scale-[0.98] ${
              activeSection === 'upcoming' && upcomingFilter === 'going'
                ? 'bg-[#FFF3EB] ring-1 ring-[#F5C5AA]'
                : 'hover:bg-[var(--color-bg-page)]/70'
            }`}
          >
            <span className="font-display text-[28px] font-bold leading-none text-[var(--color-brand-accessible)]">
              {buckets.goingCount}
            </span>
            <span
              className={`mt-1 text-[11px] font-semibold ${
                activeSection === 'upcoming' && upcomingFilter === 'going'
                  ? 'text-[#B83800]'
                  : 'text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]'
              }`}
            >
              確定開衝
            </span>
            {activeSection === 'upcoming' && upcomingFilter === 'going' && (
              <span
                aria-hidden="true"
                className="absolute bottom-1 h-[2.5px] w-6 rounded-full bg-[var(--color-brand)]"
              />
            )}
          </button>

          <button
            type="button"
            aria-pressed={
              activeSection === 'upcoming' && upcomingFilter === 'maybe'
            }
            onClick={() => handleQuickFilter('upcoming', 'maybe')}
            className={`group relative flex min-h-[64px] flex-col items-center justify-center rounded-[10px] px-2 py-2 text-center transition active:scale-[0.98] ${
              activeSection === 'upcoming' && upcomingFilter === 'maybe'
                ? 'bg-[var(--color-bg-page)] ring-1 ring-[var(--color-border-strong)]'
                : 'hover:bg-[var(--color-bg-page)]/70'
            }`}
          >
            <span className="font-display text-[28px] font-bold leading-none text-[var(--color-text-secondary)]">
              {buckets.maybeCount}
            </span>
            <span
              className={`mt-1 text-[11px] font-semibold ${
                activeSection === 'upcoming' && upcomingFilter === 'maybe'
                  ? 'text-[var(--color-text-primary)]'
                  : 'text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]'
              }`}
            >
              再看看
            </span>
            {activeSection === 'upcoming' && upcomingFilter === 'maybe' && (
              <span
                aria-hidden="true"
                className="absolute bottom-1 h-[2.5px] w-6 rounded-full bg-[var(--color-text-secondary)]"
              />
            )}
          </button>
        </div>
      </section>

      {/* 2. 待回覆的完賽同行邀請通知 */}
      {pendingInvites.length > 0 && (
        <section aria-label="待確認的完賽同行邀請" className="space-y-2.5">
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
      <section aria-label="運動成就" className="space-y-3">
        <h3 className="px-0.5 text-sm font-bold text-[var(--color-text-primary)]">
          運動成就
        </h3>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {/* 台灣百岳挑戰：山岳輪廓直接與完成進度連動填色，數據色與登山綠一致 */}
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
            <div className="space-y-2">
              <div className="relative overflow-hidden rounded-[8px] bg-[var(--color-bg-page)] px-2 pb-2 pt-3">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 44"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 top-0 h-11 w-full text-[#087D5C]"
                >
                  <defs>
                    <clipPath id="baiyue-progress-clip">
                      <rect
                        x="0"
                        y="0"
                        width={Math.round(
                          (completedBaiyueCount / TAIWAN_BAIYUE.length) * 300
                        )}
                        height="44"
                      />
                    </clipPath>
                  </defs>
                  {/* 未完成山脈底層輪廓 */}
                  <path
                    d="M0 44 L22 24 L48 36 L82 14 L118 32 L156 6 L194 28 L228 16 L264 34 L286 22 L300 32 L300 44 Z"
                    fill="currentColor"
                    opacity="0.11"
                  />
                  {/* 依實際完登進度同步點亮的山脈剪影 */}
                  <path
                    d="M0 44 L22 24 L48 36 L82 14 L118 32 L156 6 L194 28 L228 16 L264 34 L286 22 L300 32 L300 44 Z"
                    fill="currentColor"
                    opacity="0.36"
                    clipPath="url(#baiyue-progress-clip)"
                  />
                </svg>

                <div className="relative z-10 grid grid-cols-10 gap-1 pt-3">
                  {baiyueMilestones.map((m) => (
                    <div
                      key={m.threshold}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className={`flex h-3 w-3 items-center justify-center rounded-full border transition ${
                          m.unlocked
                            ? 'border-[#087D5C] bg-[#087D5C] text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        {m.unlocked && <Check className="h-2 w-2" strokeWidth={3} />}
                      </span>
                      <span
                        className={`tabular-nums text-[10px] font-semibold leading-none ${
                          m.unlocked
                            ? 'text-[#087D5C]'
                            : 'text-[var(--color-text-secondary)]'
                        }`}
                      >
                        {m.threshold}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                每完成 10 座百岳點亮里程碑 · 點擊檢視完整百岳清單
              </p>
            </div>
          </AchievementCard>

          {/* 世界七大馬：精簡七城市獨立地標獎章橫向預覽，完整大獎章收藏於詳細畫面 */}
          <AchievementCard
            title="世界七大馬挑戰"
            subtitle="點擊開啟完整七城市獎章收藏"
            count={completedMajorsCount}
            total={WORLD_MARATHON_MAJORS.length}
            unit="場"
            accentColor="#2563EB"
            icon={Medal}
            onClick={() => setMajorsModalOpen(true)}
          >
            <div className="space-y-2">
              <div className="no-scrollbar flex items-start justify-between gap-2 overflow-x-auto pb-0.5 pt-1">
                {WORLD_MARATHON_MAJORS.map((major) => {
                  const record = completedMajorsMap[major.id];
                  const unlocked = Boolean(record);
                  const cityName = MAJOR_CITY_ZH[major.id] ?? major.name;

                  return (
                    <div key={major.id} className="shrink-0">
                      <MajorCityMedal
                        majorId={major.id}
                        cityName={cityName}
                        unlocked={unlocked}
                        year={record?.year}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>

              <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                七大城市專屬地標獎章 · 點擊紀錄完賽年份與成績
              </p>
            </div>
          </AchievementCard>
        </div>
      </section>

      {/* 4. 個人即將行程與完成紀錄（scroll-mt-4 避免捲動定位時貼齊或被上方遮擋） */}
      <section
        ref={recordsSectionRef}
        aria-label="個人行程與完成紀錄"
        className="scroll-mt-4 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="切換即將行程與完成紀錄"
            className="inline-flex rounded-[10px] bg-[var(--color-bg-subtle)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'upcoming'}
              onClick={() => setActiveSection('upcoming')}
              className={`tabular-nums min-h-[36px] rounded-[8px] px-4 text-xs font-semibold transition ${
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
              className={`tabular-nums min-h-[36px] rounded-[8px] px-4 text-xs font-semibold transition ${
                activeSection === 'completed'
                  ? 'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] shadow-sm'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              完成紀錄 ({buckets.completed.length})
            </button>
          </div>

          {/* 即將行程 RSVP 子篩選（與頂部「確定開衝／再看看」統計共用狀態） */}
          {activeSection === 'upcoming' && (
            <div
              role="group"
              aria-label="依參與意願篩選即將行程"
              className="flex items-center gap-1"
            >
              {(
                [
                  { key: 'all', label: '全部', count: buckets.upcoming.length },
                  { key: 'going', label: '衝了', count: buckets.goingCount },
                  { key: 'maybe', label: '再看看', count: buckets.maybeCount },
                ] as const
              ).map((opt) => {
                const active = upcomingFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setUpcomingFilter(opt.key)}
                    className={`tabular-nums min-h-[32px] rounded-[8px] px-2.5 text-xs font-semibold transition ${
                      active
                        ? opt.key === 'going'
                          ? 'bg-[#FFF3EB] text-[#B83800] ring-1 ring-[#F5C5AA]'
                          : 'bg-[var(--color-text-primary)] text-white'
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    {opt.label} ({opt.count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* A. 即將行程清單 */}
        {activeSection === 'upcoming' && (
          <>
            {filteredUpcoming.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title={
                  upcomingFilter === 'going'
                    ? '目前沒有「確定開衝」的即將行程'
                    : upcomingFilter === 'maybe'
                      ? '目前沒有「再看看」的觀望行程'
                      : '目前尚未加入即將到來的挑戰'
                }
                description={
                  upcomingFilter !== 'all'
                    ? '可切換回「全部」查看其他行程，或前往「活動」探索新挑戰。'
                    : '前往「挑戰」或「活動」表態參與，行程會自動整理在這裡。'
                }
              />
            ) : (
              <div className="space-y-2.5">
                {filteredUpcoming.map((act) => {
                  const myStatus = act.rsvps[profile.uid]?.status;

                  return (
                    <article
                      key={act.id}
                      onClick={() => onOpenDetail(act)}
                      className="cursor-pointer rounded-[12px] bg-[var(--color-bg-card)] p-3.5 transition hover:bg-neutral-50/80"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <EventCategoryLabel
                            category={act.category}
                            customSportName={act.customSportName}
                            title={act.title}
                            variant="dot"
                          />
                          <h4 className="mt-1 break-words text-[15px] font-bold text-[var(--color-text-primary)]">
                            {act.title}
                          </h4>
                          <div className="tabular-nums mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--color-text-secondary)]">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3 shrink-0" />
                              {formatActivityDateRange(
                                act.eventDate,
                                act.endDate,
                                true
                              )}
                            </span>
                            {act.location && (
                              <span className="inline-flex min-w-0 items-center gap-1">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span className="break-words">
                                  {act.location}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenDiscussion(act);
                            }}
                            aria-label={`進入 ${act.title} 討論串`}
                            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[8px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
                          >
                            <MessageSquare className="h-4 w-4" strokeWidth={1.9} />
                          </button>

                          {!isActivityRsvpLocked(act) && (
                            <ParticipationStatus
                              currentStatus={myStatus}
                              disabled={busyRsvpId === act.id}
                              mode="compact"
                              onSelect={(status) => onSelectRsvp(act.id, status)}
                            />
                          )}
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
          <div className="space-y-3.5">
            {buckets.completed.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <select
                      aria-label="篩選完賽運動類型"
                      value={completedCategory}
                      onChange={(e) =>
                        setCompletedCategory(
                          e.target.value as UnifiedCategoryFilterKey
                        )
                      }
                      className="h-9 appearance-none rounded-[8px] bg-[var(--color-bg-card)] pl-3 pr-7 text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none"
                    >
                      {SPORT_FILTER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-secondary)]" />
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
                      className="tabular-nums h-9 appearance-none rounded-[8px] bg-[var(--color-bg-card)] pl-3 pr-7 text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none"
                    >
                      <option value="all">全部年份</option>
                      {completedAvailableYears.map((yr) => (
                        <option key={yr} value={String(yr)}>
                          {yr} 年
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-secondary)]" />
                  </div>

                  {hasCompletedFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setCompletedCategory('all');
                        setCompletedYear('all');
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-[8px] px-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]"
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
              <ol className="relative space-y-2.5 pl-5 before:absolute before:bottom-3 before:left-[7px] before:top-3 before:w-[2px] before:bg-[var(--color-border)]">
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
                        className="absolute -left-5 top-4 h-3 w-3 rounded-full ring-4 ring-[var(--color-bg-page)]"
                      />

                      <article
                        onClick={() => onOpenDetail(act)}
                        className="cursor-pointer rounded-[12px] bg-[var(--color-bg-card)] p-3.5 transition hover:bg-neutral-50/80"
                      >
                        <div className="flex items-start gap-3">
                          {/* 有上傳紀念照片時，於左側顯示精簡縮圖；無照片時維持純文字卡片不留空白圖區 */}
                          {act.memoryPhotoUrl && (
                            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-[8px] bg-neutral-900 sm:h-16 sm:w-24">
                              <img
                                src={act.memoryPhotoUrl}
                                alt={`${act.title} 紀念照片`}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          )}

                          <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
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

                              <h4 className="mt-1 truncate text-[15px] font-bold text-[var(--color-text-primary)]">
                                {act.title}
                              </h4>

                              {act.location && (
                                <p className="mt-0.5 truncate text-xs text-[var(--color-text-secondary)]">
                                  {act.location}
                                </p>
                              )}

                              {act.completionNote && (
                                <div className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-[6px] bg-[var(--status-success-bg)] px-2 py-1 text-xs font-semibold text-[var(--status-success)]">
                                  <Award className="h-3.5 w-3.5 shrink-0" />
                                  <span className="truncate">
                                    {act.completionNote}
                                  </span>
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenInviteCompanion(act);
                              }}
                              aria-label={`邀請朋友加入 ${act.title} 共同完賽`}
                              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[8px] bg-[var(--color-bg-page)] px-2.5 text-xs font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-subtle)]"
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
