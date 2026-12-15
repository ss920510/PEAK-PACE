import { useEffect, useMemo, useState } from 'react';
import { Filter, List, MessageSquare, X } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { useUsers } from './contexts/UsersContext';
import { useActivities } from './hooks/useActivities';
import { useChannelSummaries } from './hooks/useChatMessages';
import {
  LOBBY_CHANNEL_ID,
  SPORT_CATEGORIES,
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
import { isSwimmingActivity } from './lib/sportMeta';
import { findBaiyueIdByPeakInfo } from './data/taiwanPeaks';
import { clearDemoChannelMessages } from './lib/demoStore';
import { getLineShareUrl } from './lib/errorMessages';
import { LoginGate } from './components/auth/LoginGate';
import { AppHeader } from './components/ui/AppHeader';
import {
  BottomNavigation,
  type MainTab,
} from './components/ui/BottomNavigation';
import { LoadingSkeleton } from './components/ui/LoadingSkeleton';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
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
import { CompleteActivityModal } from './components/activities/CompleteActivityModal';
import { InviteCompanionModal } from './components/activities/InviteCompanionModal';
import { MyChallengesView } from './components/profile/MyChallengesView';
import { ChatPanel } from './components/chat/ChatPanel';
import { ChatChannelList } from './components/chat/ChatChannelList';
import { ProfileModal } from './components/profile/ProfileModal';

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
  const { summaries: chatSummaries, lastReadMap } = useChannelSummaries();

  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // 預設首頁為「挑戰（倒數）」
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

  // 統一確認對話框狀態（取代原生 window.confirm）
  const [pendingConfirm, setPendingConfirm] = useState<
    | { kind: 'delete_activity'; activity: Activity }
    | { kind: 'delete_thread'; activity: Activity }
    | null
  >(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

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

  // 「活動」清單與日曆套用篩選視窗條件
  const calendarActivities = useMemo(() => {
    return activities.filter((act) => {
      if (filters.status === 'upcoming') {
        if (act.completed || isPastActivity(act.eventDate)) return false;
      } else if (filters.status === 'completed') {
        if (!act.completed && !isPastActivity(act.eventDate)) return false;
      }

      if (filters.category === 'swimming') {
        if (!isSwimmingActivity(act.category, act.customSportName, act.title)) {
          return false;
        }
      } else if (
        filters.category !== 'all' &&
        act.category !== filters.category
      ) {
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

  // 計算底部導覽列「聊天室」未讀頻道總數
  const unreadChatCount = useMemo(() => {
    if (!profile) return 0;
    const channelIds = [
      LOBBY_CHANNEL_ID,
      ...chatThreadActivities.map((a) => getActivityChannelId(a.id)),
    ];
    let count = 0;
    for (const cid of channelIds) {
      const summary = chatSummaries[cid];
      if (!summary?.lastMessageAt) continue;
      if (summary.lastMessageSenderId === profile.uid) continue;
      const lastRead = lastReadMap[cid] ?? 0;
      if (summary.lastMessageAt.getTime() > lastRead) {
        count += 1;
      }
    }
    return count;
  }, [profile, chatThreadActivities, chatSummaries, lastReadMap]);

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

  const handleRequestDeleteThread = (activity: Activity) => {
    setPendingConfirm({ kind: 'delete_thread', activity });
  };

  const handleRequestDeleteActivity = (activity: Activity) => {
    setPendingConfirm({ kind: 'delete_activity', activity });
  };

  const handleExecuteConfirm = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    try {
      if (pendingConfirm.kind === 'delete_thread') {
        const activity = pendingConfirm.activity;
        if (!deletedThreadIds.includes(activity.id)) {
          persistDeletedThreads([...deletedThreadIds, activity.id]);
        }
        if (isDemoMode) {
          clearDemoChannelMessages(getActivityChannelId(activity.id));
        }
        if (selectedActivityId === activity.id) {
          setSelectedActivityId(null);
          setActiveChannelType('lobby');
          setMobileChatView('list');
        }
        if (mobileThreadActivityId === activity.id) {
          setMobileThreadActivityId(null);
        }
        showToast(`已移除「${activity.title}」討論串`);
      } else {
        const activity = pendingConfirm.activity;
        await deleteActivity(activity.id);
        if (selectedActivityId === activity.id) {
          setSelectedActivityId(null);
          setActiveChannelType('lobby');
        }
        if (mobileThreadActivityId === activity.id) {
          setMobileThreadActivityId(null);
        }
        if (countdownDetailActivityId === activity.id) {
          setCountdownDetailActivityId(null);
        }
        showToast('已刪除活動');
      }
      setPendingConfirm(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '操作失敗');
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleFormSubmit = async (input: ActivityFormInput) => {
    if (editingActivity) {
      await updateActivity(editingActivity.id, input);
      showToast('已更新活動項目');
    } else {
      const newId = await createActivity(input);
      setSelectedActivityId(newId);
      setFilters(DEFAULT_TIMELINE_FILTERS);
      showToast('已新增活動');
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

  const activeRightChannelId =
    activeChannelType === 'activity' && selectedDesktopActivity
      ? getActivityChannelId(selectedDesktopActivity.id)
      : LOBBY_CHANNEL_ID;

  const activeRightTitle =
    activeChannelType === 'activity' && selectedDesktopActivity
      ? selectedDesktopActivity.title
      : '群組聊天大廳';

  const activeRightSubtitle =
    activeChannelType === 'activity' && selectedDesktopActivity
      ? `${formatShortActivityDateTime(selectedDesktopActivity.eventDate)}・${selectedDesktopActivity.location}`
      : undefined;

  const desktopMainTab: 'countdown' | 'activities' | 'mine' =
    activeTab === 'chat' ? 'countdown' : activeTab;

  const openCreateModal = (dateKey: string | null = null) => {
    setEditingActivity(null);
    setFormInitialDate(dateKey);
    setFormOpen(true);
  };

  // 作用中篩選標籤清單
  const activeFilterChips: Array<{
    key: string;
    label: string;
    onRemove: () => void;
  }> = [];
  if (filters.status !== 'all') {
    activeFilterChips.push({
      key: 'status',
      label: filters.status === 'upcoming' ? '即將到來' : '已完賽',
      onRemove: () => setFilters((prev) => ({ ...prev, status: 'all' })),
    });
  }
  if (filters.category !== 'all') {
    activeFilterChips.push({
      key: 'category',
      label:
        filters.category === 'swimming'
          ? '游泳'
          : filters.category === 'hiking'
            ? '登山'
            : SPORT_CATEGORIES[filters.category].label,
      onRemove: () => setFilters((prev) => ({ ...prev, category: 'all' })),
    });
  }
  if (filters.year !== 'all') {
    activeFilterChips.push({
      key: 'year',
      label: `${filters.year} 年`,
      onRemove: () => setFilters((prev) => ({ ...prev, year: 'all' })),
    });
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      {/* 精簡共用 Header */}
      <AppHeader
        activeTab={activeTab}
        desktopMainTab={desktopMainTab}
        profile={profile}
        isDemoMode={isDemoMode}
        isOffline={isOffline}
        onExitDemoMode={exitDemoMode}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'chat') setMobileChatView('list');
        }}
        onOpenCreateActivity={() => openCreateModal(null)}
        onOpenProfileModal={() => setProfileModalOpen(true)}
      />

      {/* 主內容工作區 */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* 左側／主內容區 */}
        <main
          className={`min-h-0 flex-1 flex-col overflow-hidden ${
            activeTab === 'chat' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* 分頁 1：挑戰（倒數首頁 ＋ 即將到來的挑戰清單） */}
          {desktopMainTab === 'countdown' && (
            <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto main-bottom-pad lg:pb-6">
              {activitiesLoading ? (
                <LoadingSkeleton variant="hero" />
              ) : (
                <CountdownHeroView
                  activities={activities}
                  currentUid={profile.uid}
                  usersById={usersById}
                  busyRsvpId={busyRsvpId}
                  onSelectRsvp={handleRsvp}
                  onOpenDetail={(act) => setCountdownDetailActivityId(act.id)}
                  onOpenDiscussion={handleOpenDiscussion}
                  onOpenCreateActivity={() => openCreateModal(null)}
                />
              )}
            </div>
          )}

          {/* 分頁 2：活動（預設清單檢視 ＋ 精簡月曆 ＋ 作用中篩選標籤） */}
          {desktopMainTab === 'activities' && (
            <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pt-4 main-bottom-pad sm:px-5 lg:px-8 lg:py-6">
              <div className="mx-auto max-w-[920px] space-y-4">
                {/* 頂部篩選控制列 */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    {activeFilterChips.length > 0 ? (
                      <>
                        {activeFilterChips.map((chip) => (
                          <button
                            key={chip.key}
                            type="button"
                            onClick={chip.onRemove}
                            aria-label={`移除篩選條件：${chip.label}`}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-[8px] bg-[var(--color-text-primary)] px-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                          >
                            <span>{chip.label}</span>
                            <X className="h-3.5 w-3.5" />
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setFilters(DEFAULT_TIMELINE_FILTERS)}
                          className="min-h-[34px] px-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                        >
                          清除全部
                        </button>
                      </>
                    ) : (
                      <p className="text-xs font-medium text-[var(--color-text-secondary)]">
                        探索群組挑戰、確認截止日與報名狀態
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setFilterModalOpen(true)}
                    className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3.5 text-xs font-semibold transition ${
                      activeFilterCount > 0
                        ? 'border-[var(--color-text-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <Filter className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                    <span className="tabular-nums">
                      {activeFilterCount > 0
                        ? `篩選 (${activeFilterCount})`
                        : '篩選'}
                    </span>
                  </button>
                </div>

                {activitiesError && (
                  <div className="rounded-[12px] bg-[var(--status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--status-danger)]">
                    {activitiesError}
                  </div>
                )}

                {activitiesLoading ? (
                  <LoadingSkeleton variant="list" />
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
                    onCreateOnDate={(dateKey) => openCreateModal(dateKey)}
                    onEdit={(act) => {
                      setEditingActivity(act);
                      setFormInitialDate(null);
                      setFormOpen(true);
                    }}
                    onDelete={handleRequestDeleteActivity}
                  />
                )}
              </div>
            </div>
          )}

          {/* 分頁 4（桌機第 3）：我的（個人運動成就中心） */}
          {desktopMainTab === 'mine' && (
            <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pt-4 main-bottom-pad sm:px-5 lg:px-8 lg:py-6">
              {activitiesLoading ? (
                <LoadingSkeleton variant="profile" />
              ) : (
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
              )}
            </div>
          )}
        </main>

        {/* 手機與平板分頁 3：聊天室 */}
        {activeTab === 'chat' && (
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden pb-[calc(56px+env(safe-area-inset-bottom,0px))] lg:hidden">
            {mobileChatView === 'list' ? (
              <ChatChannelList
                activities={chatThreadActivities}
                currentUid={profile.uid}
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
                onDeleteThread={handleRequestDeleteThread}
              />
            ) : (
              <ChatPanel
                channelId={activeRightChannelId}
                title={activeRightTitle}
                subtitle={activeRightSubtitle}
                onBack={() => setMobileChatView('list')}
                onDeleteThread={
                  activeChannelType === 'activity' && selectedDesktopActivity
                    ? () => handleRequestDeleteThread(selectedDesktopActivity)
                    : undefined
                }
              />
            )}
          </section>
        )}

        {/* 桌機版右側常駐聊天面板 */}
        <aside className="hidden min-h-0 w-[clamp(320px,28vw,400px)] shrink-0 flex-col overflow-hidden border-l border-[var(--color-border)] bg-[var(--color-bg-card)] lg:flex">
          <div className="grid shrink-0 grid-cols-2 gap-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-page)] p-2">
            <button
              type="button"
              onClick={() => setDesktopChatView('list')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-xs font-semibold transition ${
                desktopChatView === 'list'
                  ? 'bg-[var(--color-text-primary)] text-white'
                  : 'text-[var(--color-text-secondary)] hover:bg-white hover:text-[var(--color-text-primary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              頻道列表
            </button>
            <button
              type="button"
              onClick={() => setDesktopChatView('room')}
              className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-xs font-semibold transition ${
                desktopChatView === 'room'
                  ? 'bg-[var(--color-text-primary)] text-white'
                  : 'text-[var(--color-text-secondary)] hover:bg-white hover:text-[var(--color-text-primary)]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              目前對話
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            {desktopChatView === 'list' ? (
              <ChatChannelList
                activities={chatThreadActivities}
                currentUid={profile.uid}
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
                onDeleteThread={handleRequestDeleteThread}
              />
            ) : (
              <ChatPanel
                channelId={activeRightChannelId}
                title={activeRightTitle}
                subtitle={activeRightSubtitle}
                onDeleteThread={
                  activeChannelType === 'activity' && selectedDesktopActivity
                    ? () => handleRequestDeleteThread(selectedDesktopActivity)
                    : undefined
                }
              />
            )}
          </div>
        </aside>
      </div>

      {/* 手機版底部固定 4 分頁導覽列：挑戰 | 活動 | 聊天室 | 我的 */}
      <BottomNavigation
        activeTab={activeTab}
        unreadChatCount={unreadChatCount}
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
        onDelete={handleRequestDeleteActivity}
      />

      {/* 手機版單一活動討論串 */}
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

      {/* 統一破壞性操作確認對話框 */}
      <ConfirmDialog
        open={pendingConfirm !== null}
        title={
          pendingConfirm?.kind === 'delete_thread'
            ? '移除活動討論串'
            : '刪除活動'
        }
        description={
          pendingConfirm?.kind === 'delete_thread'
            ? `確定要移除「${pendingConfirm.activity.title}」的討論串嗎？這不會刪除活動本身，之後仍可從活動詳情重新開啟討論。`
            : `確定要刪除「${pendingConfirm?.activity.title ?? ''}」嗎？刪除後將無法復原。`
        }
        confirmLabel={
          pendingConfirm?.kind === 'delete_thread' ? '移除討論串' : '確認刪除'
        }
        tone="danger"
        busy={confirmBusy}
        onConfirm={() => void handleExecuteConfirm()}
        onCancel={() => setPendingConfirm(null)}
      />

      {/* 精簡操作提示 */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(72px+env(safe-area-inset-bottom,0px))] left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-[var(--color-bg-dark)] px-4 py-2.5 text-xs font-semibold text-white shadow-lg lg:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
