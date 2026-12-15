import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Eye,
  Filter,
  List,
  MessageSquare,
  Plus,
  Timer,
  UserCheck,
} from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { useUsers } from './contexts/UsersContext';
import { useActivities } from './hooks/useActivities';
import {
  LOBBY_CHANNEL_ID,
  getActivityChannelId,
  type Activity,
  type ActivityFormInput,
  type RsvpStatus,
} from './types/models';
import {
  formatShortActivityDateTime,
  isPastActivity,
  toDateInputValue,
} from './lib/dateUtils';
import { findBaiyueIdByPeakInfo } from './data/taiwanPeaks';
import { clearDemoChannelMessages } from './lib/demoStore';
import { getLineShareUrl } from './lib/errorMessages';
import { LoginGate } from './components/auth/LoginGate';
import { MobileTabBar, type MainTab } from './components/layout/MobileTabBar';
import { CalendarView } from './components/activities/CalendarView';
import { ActivityDetailModal } from './components/activities/ActivityDetailModal';
import { ActivityFormModal } from './components/activities/ActivityFormModal';
import { ActivityDetailSheet } from './components/activities/ActivityDetailSheet';
import {
  DEFAULT_TIMELINE_FILTERS,
  FilterModal,
  countActiveFilters,
  type TimelineFilters,
} from './components/activities/FilterModal';
import { CountdownHeroView } from './components/activities/CountdownHeroView';
import { TeamStatsBar } from './components/activities/TeamStatsBar';
import { CompleteActivityModal } from './components/activities/CompleteActivityModal';
import { InviteCompanionModal } from './components/activities/InviteCompanionModal';
import { MyChallengesView } from './components/profile/MyChallengesView';
import { ChatPanel } from './components/chat/ChatPanel';
import { ChatChannelList } from './components/chat/ChatChannelList';
import { ProfileModal } from './components/profile/ProfileModal';
import { UserAvatar } from './components/profile/UserAvatar';

export function App() {
  const {
    phase,
    isDemoMode,
    profile,
    updateProfile,
    updateCompletedBaiyue,
    updateCompletedMajors,
    signOut,
    exitDemoMode,
  } = useAuth();
  const { usersById, memberCount } = useUsers();
  const {
    activities,
    loading: activitiesLoading,
    error: activitiesError,
    createActivity,
    updateActivity,
    deleteActivity,
    setRsvp,
    setCompletion,
    inviteCompletionCompanion,
    respondCompletionInvite,
  } = useActivities();

  // 預設首頁為「倒數」
  const [activeTab, setActiveTab] = useState<MainTab>('countdown');
  const [filters, setFilters] = useState<TimelineFilters>(
    DEFAULT_TIMELINE_FILTERS
  );
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const [desktopChatView, setDesktopChatView] = useState<'list' | 'room'>(
    'room'
  );
  const [activeChannelType, setActiveChannelType] = useState<
    'lobby' | 'activity'
  >('lobby');
  const [mobileChatView, setMobileChatView] = useState<'list' | 'room'>('list');
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    null
  );
  const [countdownDetailActivityId, setCountdownDetailActivityId] = useState<
    string | null
  >(null);
  const [mobileThreadActivityId, setMobileThreadActivityId] = useState<
    string | null
  >(null);
  const [deletedThreadIds, setDeletedThreadIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('peak_pace_deleted_threads');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : [];
    } catch {
      return [];
    }
  });

  const [formOpen, setFormOpen] = useState(false);
  const [formInitialDate, setFormInitialDate] = useState<string | null>(null);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [completingActivity, setCompletingActivity] = useState<Activity | null>(
    null
  );
  const [invitingActivityId, setInvitingActivityId] = useState<string | null>(
    null
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [busyRsvpId, setBusyRsvpId] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const availableYears = useMemo(() => {
    const set = new Set<number>([2027, 2028]);
    for (const act of activities) {
      set.add(act.eventDate.getFullYear());
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [activities]);

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  // 「活動」日曆套用篩選視窗條件
  const calendarActivities = useMemo(() => {
    return activities.filter((act) => {
      if (filters.status === 'upcoming') {
        if (act.completed || isPastActivity(act.eventDate)) return false;
      } else if (filters.status === 'completed') {
        if (!act.completed && !isPastActivity(act.eventDate)) return false;
      }

      if (filters.category !== 'all' && act.category !== filters.category) {
        return false;
      }
      if (
        filters.year !== 'all' &&
        act.eventDate.getFullYear() !== filters.year
      ) {
        return false;
      }
      return true;
    });
  }, [activities, filters]);

  const selectedDesktopActivity = useMemo(
    () => activities.find((a) => a.id === selectedActivityId) ?? null,
    [activities, selectedActivityId]
  );

  const mobileThreadActivity = useMemo(
    () => activities.find((a) => a.id === mobileThreadActivityId) ?? null,
    [activities, mobileThreadActivityId]
  );

  const invitingActivity = useMemo(
    () => activities.find((a) => a.id === invitingActivityId) ?? null,
    [activities, invitingActivityId]
  );

  const countdownDetailActivity = useMemo(
    () => activities.find((a) => a.id === countdownDetailActivityId) ?? null,
    [activities, countdownDetailActivityId]
  );

  const chatThreadActivities = useMemo(
    () => activities.filter((a) => !deletedThreadIds.includes(a.id)),
    [activities, deletedThreadIds]
  );

  if (phase !== 'ready' || !profile) {
    return <LoginGate />;
  }

  const handleCopyShareLink = async () => {
    try {
      const shareUrl = getLineShareUrl();
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      showToast('已複製 LINE 外部開啟連結');
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      showToast('無法自動複製，請手動複製網址');
    }
  };

  const handleRsvp = async (activityId: string, status: RsvpStatus) => {
    setBusyRsvpId(activityId);
    try {
      await setRsvp(activityId, status);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '更新狀態失敗');
    } finally {
      setBusyRsvpId(null);
    }
  };

  const persistDeletedThreads = (nextIds: string[]) => {
    setDeletedThreadIds(nextIds);
    try {
      window.localStorage.setItem(
        'peak_pace_deleted_threads',
        JSON.stringify(nextIds)
      );
    } catch {
      // 忽略瀏覽器儲存限制
    }
  };

  const handleOpenDiscussion = (activity: Activity) => {
    if (deletedThreadIds.includes(activity.id)) {
      persistDeletedThreads(
        deletedThreadIds.filter((id) => id !== activity.id)
      );
    }
    setSelectedActivityId(activity.id);
    setActiveChannelType('activity');
    setDesktopChatView('room');
    if (window.innerWidth < 1024) {
      setMobileThreadActivityId(activity.id);
    }
  };

  const handleDeleteThread = (activity: Activity) => {
    const confirmed = window.confirm(
      `確定要刪除「${activity.title}」的討論串嗎？（不會刪除活動本身，之後仍可從活動詳情重新開啟討論）`
    );
    if (!confirmed) return;

    if (!deletedThreadIds.includes(activity.id)) {
      persistDeletedThreads([...deletedThreadIds, activity.id]);
    }
    if (isDemoMode) {
      clearDemoChannelMessages(getActivityChannelId(activity.id));
    }
    if (selectedActivityId === activity.id) {
      setSelectedActivityId(null);
      setActiveChannelType('lobby');
    }
    if (mobileThreadActivityId === activity.id) {
      setMobileThreadActivityId(null);
    }
    showToast(`已刪除「${activity.title}」討論串`);
  };

  const handleFormSubmit = async (input: ActivityFormInput) => {
    if (editingActivity) {
      await updateActivity(editingActivity.id, input);
      showToast('已更新活動項目');
    } else {
      const newId = await createActivity(input);
      setSelectedActivityId(newId);
      setFilters(DEFAULT_TIMELINE_FILTERS);
      showToast('已新增至活動日曆');
    }
  };

  const handleCompleteSubmit = async (
    activityId: string,
    completed: boolean,
    note: string | null
  ) => {
    await setCompletion(activityId, completed, note);

    const targetAct = activities.find((a) => a.id === activityId);
    if (
      completed &&
      targetAct &&
      targetAct.category === 'hiking' &&
      targetAct.peakInfo?.group === 'baiyue' &&
      targetAct.rsvps[profile.uid]?.status === 'going'
    ) {
      const peakId = findBaiyueIdByPeakInfo(targetAct.peakInfo);
      if (peakId && !profile.completedBaiyue?.[peakId]) {
        await updateCompletedBaiyue({
          ...(profile.completedBaiyue ?? {}),
          [peakId]: { date: toDateInputValue(targetAct.eventDate) },
        });
      }
    }

    showToast(completed ? '已標記完賽並更新共同戰績' : '已取消完賽標記');
  };

  const handleInviteCompanion = async (
    activityId: string,
    targetUid: string
  ) => {
    await inviteCompletionCompanion(activityId, targetUid);
    const targetName = usersById[targetUid]?.displayName || '朋友';
    showToast(`已邀請 ${targetName} 加入共同完賽`);
  };

  const handleRespondInvite = async (activityId: string, accept: boolean) => {
    await respondCompletionInvite(activityId, accept);

    if (accept) {
      const targetAct = activities.find((a) => a.id === activityId);
      if (
        targetAct &&
        targetAct.category === 'hiking' &&
        targetAct.peakInfo?.group === 'baiyue'
      ) {
        const peakId = findBaiyueIdByPeakInfo(targetAct.peakInfo);
        if (peakId && !profile.completedBaiyue?.[peakId]) {
          await updateCompletedBaiyue({
            ...(profile.completedBaiyue ?? {}),
            [peakId]: { date: toDateInputValue(targetAct.eventDate) },
          });
        }
      }
      showToast('已接受邀請並同步至我的完賽資料');
    } else {
      showToast('已婉拒此完賽邀請');
    }
  };

  const handleDeleteActivity = async (activity: Activity) => {
    const confirmed = window.confirm(
      `確定要刪除「${activity.title}」嗎？刪除後無法復原。`
    );
    if (!confirmed) return;
    try {
      await deleteActivity(activity.id);
      if (selectedActivityId === activity.id) {
        setSelectedActivityId(null);
        setActiveChannelType('lobby');
      }
      if (mobileThreadActivityId === activity.id) {
        setMobileThreadActivityId(null);
      }
      showToast('已刪除活動');
    } catch (err) {
      showToast(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  const activeRightChannelId =
    activeChannelType === 'activity' && selectedDesktopActivity
      ? getActivityChannelId(selectedDesktopActivity.id)
      : LOBBY_CHANNEL_ID;

  const activeRightTitle =
    activeChannelType === 'activity' && selectedDesktopActivity
      ? selectedDesktopActivity.title
      : '聊天室';

  const activeRightSubtitle =
    activeChannelType === 'activity' && selectedDesktopActivity
      ? `${formatShortActivityDateTime(selectedDesktopActivity.eventDate)}・${selectedDesktopActivity.location}`
      : undefined;

  const desktopMainTab: 'countdown' | 'activities' | 'mine' =
    activeTab === 'chat' ? 'countdown' : activeTab;

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* 本機預覽模式精簡提示條 */}
      {isDemoMode && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--text-primary)] px-3.5 py-1 text-[11px] text-white">
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              本機預覽模式（設定 .env.local 啟用多人同步）
            </span>
          </span>
          <button
            type="button"
            onClick={exitDemoMode}
            className="shrink-0 rounded-[6px] border border-zinc-600 px-2 py-0.5 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
          >
            設定
          </button>
        </div>
      )}

      {/* 極簡頂部工具列 */}
      <header className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 safe-pt lg:px-6">
        <div className="flex min-w-0 items-center gap-5">
          <button
            type="button"
            onClick={() => setActiveTab('countdown')}
            aria-label="回到首頁倒數"
            className="inline-flex min-w-0 items-center gap-2 text-left transition hover:opacity-80"
          >
            <img
              src={`${import.meta.env.BASE_URL}icons/icon.svg`}
              alt=""
              className="h-7 w-7 shrink-0 rounded-[6px]"
            />
            <span
              style={{ letterSpacing: '0.06em' }}
              className="truncate text-base font-bold text-[var(--text-primary)] sm:text-lg"
            >
              PEAK &amp; PACE
            </span>
          </button>

          {/* 桌機版主分頁切換（倒數 / 活動 / 我的；右側常駐聊天室） */}
          <nav
            aria-label="桌機主分頁"
            className="hidden items-center gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-0.5 lg:inline-flex"
          >
            {(
              [
                { key: 'countdown', label: '倒數', icon: Timer },
                { key: 'activities', label: '活動', icon: CalendarDays },
                { key: 'mine', label: '我的', icon: UserCheck },
              ] as const
            ).map(({ key, label, icon: Icon }) => {
              const active = desktopMainTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-xs font-semibold transition ${
                    active
                      ? 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--accent-track)]'
                      : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingActivity(null);
              setFormInitialDate(null);
              setFormOpen(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-[8px] bg-[var(--accent-track)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-track-hover)] sm:px-3.5 sm:text-sm"
          >
            <Plus className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            <span>新增活動</span>
          </button>

          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            aria-label="個人頭貼與設定"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-white py-1 pl-1 pr-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#D4D4D8]"
          >
            <UserAvatar user={profile} size="xs" />
            <span className="hidden max-w-[96px] truncate sm:inline">
              {profile.displayName}
            </span>
          </button>
        </div>
      </header>

      {/* 主內容工作區 */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* 左側／主內容區（獨立捲動容器） */}
        <main
          className={`min-h-0 flex-1 flex-col overflow-hidden ${
            activeTab === 'chat' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* 分頁 1：滿版倒數首頁 */}
          {desktopMainTab === 'countdown' && (
            <div className="h-full min-h-0 flex-1 overflow-hidden pb-[calc(52px+min(env(safe-area-inset-bottom,0px),8px))] lg:pb-0">
              {activitiesLoading ? (
                <div className="flex h-full items-center justify-center p-4 lg:px-8 lg:py-6">
                  <div className="h-64 w-full max-w-[920px] animate-pulse rounded-[8px] border border-[var(--border-subtle)] bg-white" />
                </div>
              ) : (
                <CountdownHeroView
                  activities={activities}
                  currentUid={profile.uid}
                  usersById={usersById}
                  busyRsvpId={busyRsvpId}
                  onSelectRsvp={handleRsvp}
                  onOpenDetail={(act) => setCountdownDetailActivityId(act.id)}
                  onOpenDiscussion={handleOpenDiscussion}
                  onOpenCreateActivity={() => {
                    setEditingActivity(null);
                    setFormInitialDate(null);
                    setFormOpen(true);
                  }}
                />
              )}
            </div>
          )}

          {/* 分頁 2：活動（純日曆檢視 ＋ 精簡戰績列 ＋ 篩選按鈕） */}
          {desktopMainTab === 'activities' && (
            <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pb-24 pt-3 md:px-6 lg:px-8 lg:py-6">
              <div className="mx-auto max-w-[920px] space-y-3">
                {/* 精簡頂部列：活動日曆標題 ＋ 篩選按鈕 */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                      活動日曆
                    </h2>
                    <span className="tabular-nums text-xs text-[var(--text-secondary)]">
                      點擊空白日期新增・點擊活動看詳情
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFilterModalOpen(true)}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[8px] border px-3 text-xs font-semibold transition ${
                      activeFilterCount > 0
                        ? 'border-[var(--text-primary)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[#D4D4D8]'
                    }`}
                  >
                    <Filter className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                    <span className="tabular-nums">
                      {activeFilterCount > 0
                        ? `篩選 (${activeFilterCount})`
                        : '篩選'}
                    </span>
                    {activeFilterCount > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-track)]" />
                    )}
                  </button>
                </div>

                {/* 精簡團隊戰績列 */}
                {!activitiesLoading && <TeamStatsBar activities={activities} />}

                {activitiesError && (
                  <div className="rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[var(--alert-deadline)]">
                    {activitiesError}
                  </div>
                )}

                {activitiesLoading ? (
                  <div className="h-96 animate-pulse rounded-[8px] border border-[var(--border-subtle)] bg-white" />
                ) : (
                  <CalendarView
                    activities={calendarActivities}
                    currentUid={profile.uid}
                    usersById={usersById}
                    busyRsvpId={busyRsvpId}
                    showHolidays={filters.showHolidays}
                    onSelectRsvp={handleRsvp}
                    onOpenDiscussion={handleOpenDiscussion}
                    onOpenComplete={setCompletingActivity}
                    onOpenInviteCompanion={(act) =>
                      setInvitingActivityId(act.id)
                    }
                    onCreateOnDate={(dateKey) => {
                      setEditingActivity(null);
                      setFormInitialDate(dateKey);
                      setFormOpen(true);
                    }}
                    onEdit={(act) => {
                      setEditingActivity(act);
                      setFormInitialDate(null);
                      setFormOpen(true);
                    }}
                    onDelete={handleDeleteActivity}
                  />
                )}
              </div>
            </div>
          )}

          {/* 分頁 4（桌機第 3）：我的 */}
          {desktopMainTab === 'mine' && (
            <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-3.5 pb-24 pt-3.5 md:px-6 lg:px-8 lg:py-6">
              <MyChallengesView
                profile={profile}
                usersById={usersById}
                activities={activities}
                busyRsvpId={busyRsvpId}
                onEditProfile={() => setProfileModalOpen(true)}
                onSelectRsvp={handleRsvp}
                onOpenDiscussion={handleOpenDiscussion}
                onOpenInviteCompanion={(act) => setInvitingActivityId(act.id)}
                onRespondCompletionInvite={handleRespondInvite}
                onUpdateCompletedBaiyue={updateCompletedBaiyue}
                onUpdateCompletedMajors={updateCompletedMajors}
              />
            </div>
          )}
        </main>

        {/* 手機版與平板分頁 3：聊天室（列表包含群組大廳與所有活動個別討論串，點選進入對話） */}
        {activeTab === 'chat' && (
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden pb-[calc(52px+min(env(safe-area-inset-bottom,0px),8px))] lg:hidden">
            {mobileChatView === 'list' ? (
              <ChatChannelList
                activities={chatThreadActivities}
                memberCount={memberCount}
                activeChannelId={activeRightChannelId}
                onSelectLobby={() => {
                  setActiveChannelType('lobby');
                  setMobileChatView('room');
                }}
                onSelectActivity={(act) => {
                  setSelectedActivityId(act.id);
                  setActiveChannelType('activity');
                  setMobileChatView('room');
                }}
                onDeleteThread={handleDeleteThread}
              />
            ) : (
              <ChatPanel
                channelId={activeRightChannelId}
                title={activeRightTitle}
                subtitle={activeRightSubtitle}
                onBack={() => setMobileChatView('list')}
              />
            )}
          </section>
        )}

        {/* 桌機版：右側常駐聊天面板（clamp(320px, 28vw, 400px)，獨立捲動） */}
        <aside className="hidden min-h-0 w-[clamp(320px,28vw,400px)] shrink-0 flex-col overflow-hidden border-l border-[var(--border-subtle)] bg-[var(--bg-card)] lg:flex">
          <div className="grid shrink-0 grid-cols-2 gap-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-page)] p-2">
            <button
              type="button"
              onClick={() => setDesktopChatView('list')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-xs font-semibold transition ${
                desktopChatView === 'list'
                  ? 'bg-[var(--text-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              頻道列表
            </button>
            <button
              type="button"
              onClick={() => setDesktopChatView('room')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-xs font-semibold transition ${
                desktopChatView === 'room'
                  ? 'bg-[var(--text-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              目前對話
            </button>
          </div>

          <div className="min-h-0 flex-1 flex flex-col">
            {desktopChatView === 'list' ? (
              <ChatChannelList
                activities={chatThreadActivities}
                memberCount={memberCount}
                activeChannelId={activeRightChannelId}
                onSelectLobby={() => {
                  setActiveChannelType('lobby');
                  setDesktopChatView('room');
                }}
                onSelectActivity={(act) => {
                  setSelectedActivityId(act.id);
                  setActiveChannelType('activity');
                  setDesktopChatView('room');
                }}
                onDeleteThread={handleDeleteThread}
              />
            ) : (
              <ChatPanel
                channelId={activeRightChannelId}
                title={activeRightTitle}
                subtitle={activeRightSubtitle}
              />
            )}
          </div>
        </aside>
      </div>

      {/* 手機版底部固定 4 分頁列：倒數 | 活動 | 聊天室 | 我的 */}
      <MobileTabBar
        activeTab={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          if (tab === 'chat') {
            setMobileChatView('list');
          }
        }}
      />

      {/* 從首頁倒數點開的活動詳細資料視窗 */}
      <ActivityDetailModal
        activity={countdownDetailActivity}
        currentUid={profile.uid}
        usersById={usersById}
        rsvpBusy={
          countdownDetailActivity
            ? busyRsvpId === countdownDetailActivity.id
            : false
        }
        onClose={() => setCountdownDetailActivityId(null)}
        onSelectRsvp={handleRsvp}
        onOpenDiscussion={handleOpenDiscussion}
        onOpenComplete={setCompletingActivity}
        onOpenInviteCompanion={(act) => setInvitingActivityId(act.id)}
        onEdit={(act) => {
          setEditingActivity(act);
          setFormInitialDate(null);
          setFormOpen(true);
        }}
        onDelete={handleDeleteActivity}
      />

      {/* 手機版單一項目討論串 */}
      <ActivityDetailSheet
        activity={mobileThreadActivity}
        currentUid={profile.uid}
        rsvpBusy={
          mobileThreadActivity ? busyRsvpId === mobileThreadActivity.id : false
        }
        onSelectRsvp={handleRsvp}
        onClose={() => setMobileThreadActivityId(null)}
      />

      {/* 篩選條件視窗 */}
      <FilterModal
        open={filterModalOpen}
        filters={filters}
        availableYears={availableYears}
        onClose={() => setFilterModalOpen(false)}
        onApply={setFilters}
      />

      {/* 標記完賽／完登視窗 */}
      <CompleteActivityModal
        activity={completingActivity}
        onClose={() => setCompletingActivity(null)}
        onSubmit={handleCompleteSubmit}
      />

      {/* 已完賽活動邀請同行朋友視窗 */}
      <InviteCompanionModal
        activity={invitingActivity}
        currentUid={profile.uid}
        usersById={usersById}
        onClose={() => setInvitingActivityId(null)}
        onInvite={handleInviteCompanion}
      />

      {/* 新增 / 編輯挑戰表單 */}
      <ActivityFormModal
        open={formOpen}
        editingActivity={editingActivity}
        initialDate={formInitialDate}
        onClose={() => {
          setFormOpen(false);
          setEditingActivity(null);
          setFormInitialDate(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* 個人設定視窗 */}
      <ProfileModal
        open={profileModalOpen}
        profile={profile}
        copiedShare={copiedShare}
        onClose={() => setProfileModalOpen(false)}
        onCopyShareLink={handleCopyShareLink}
        onSignOut={() => {
          setProfileModalOpen(false);
          void signOut();
        }}
        onSave={async (patch) => {
          await updateProfile(patch);
          showToast('已更新個人設定');
        }}
      />

      {/* 精簡操作提示 */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-16 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-[8px] border border-zinc-700 bg-[var(--text-primary)] px-3.5 py-2 text-xs font-medium text-white lg:bottom-5"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
