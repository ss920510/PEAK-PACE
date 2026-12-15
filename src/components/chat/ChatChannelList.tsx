import { useMemo, useState } from 'react';
import { Archive, ChevronDown, MessageSquare, Search, X } from 'lucide-react';
import {
  LOBBY_CHANNEL_ID,
  getActivityChannelId,
  type Activity,
} from '../../types/models';
import {
  useChannelMeta,
  useChannelSummaries,
} from '../../hooks/useChatMessages';
import { formatActivityDateRange } from '../../lib/dateUtils';
import { getSportVisualMeta } from '../../lib/sportMeta';
import { UserAvatar } from '../profile/UserAvatar';
import { ChatListItem } from '../ui/ChatListItem';
import { EmptyState } from '../ui/EmptyState';

interface ChatChannelListProps {
  activities: Activity[];
  currentUid: string;
  memberCount: number;
  activeChannelId: string | null;
  onSelectLobby: () => void;
  onSelectActivity: (activity: Activity) => void;
  onDeleteThread: (activity: Activity) => void;
}

export function ChatChannelList({
  activities,
  currentUid,
  memberCount,
  activeChannelId,
  onSelectLobby,
  onSelectActivity,
  onDeleteThread,
}: ChatChannelListProps) {
  const lobbyMeta = useChannelMeta(LOBBY_CHANNEL_ID);
  const { summaries, lastReadMap } = useChannelSummaries();
  const [searchQuery, setSearchQuery] = useState('');
  const [archiveOpen, setArchiveOpen] = useState(false);

  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const lobbyTitle = lobbyMeta.name || '群組聊天大廳';
  const lobbySummary = summaries[LOBBY_CHANNEL_ID];

  const hasUnread = (channelId: string): boolean => {
    const summary = summaries[channelId];
    if (!summary?.lastMessageAt) return false;
    if (summary.lastMessageSenderId === currentUid) return false;
    const lastRead = lastReadMap[channelId] ?? 0;
    return summary.lastMessageAt.getTime() > lastRead;
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const lobbyMatches = useMemo(() => {
    if (!normalizedQuery) return true;
    return (
      lobbyTitle.toLowerCase().includes(normalizedQuery) ||
      (lobbySummary?.lastMessageText?.toLowerCase().includes(normalizedQuery) ??
        false)
    );
  }, [lobbyTitle, lobbySummary, normalizedQuery]);

  // 依最後訊息時間排序（最新訊息在前；尚無摘要者依活動日期排序）
  const { activeThreads, archivedThreads } = useMemo(() => {
    const filterFn = (act: Activity) => {
      if (!normalizedQuery) return true;
      const chId = getActivityChannelId(act.id);
      const summary = summaries[chId];
      return (
        act.title.toLowerCase().includes(normalizedQuery) ||
        act.location.toLowerCase().includes(normalizedQuery) ||
        (summary?.lastMessageText?.toLowerCase().includes(normalizedQuery) ??
          false)
      );
    };

    const sortFn = (a: Activity, b: Activity) => {
      const aTime =
        summaries[getActivityChannelId(a.id)]?.lastMessageAt?.getTime() ?? 0;
      const bTime =
        summaries[getActivityChannelId(b.id)]?.lastMessageAt?.getTime() ?? 0;
      if (aTime !== bTime) return bTime - aTime;
      return a.eventDate.getTime() - b.eventDate.getTime();
    };

    const active: Activity[] = [];
    const archived: Activity[] = [];

    for (const act of activities) {
      if (!filterFn(act)) continue;
      if (act.completed) archived.push(act);
      else active.push(act);
    }

    active.sort(sortFn);
    archived.sort(sortFn);
    return { activeThreads: active, archivedThreads: archived };
  }, [activities, summaries, normalizedQuery]);

  const renderActivityRow = (act: Activity) => {
    const channelId = getActivityChannelId(act.id);
    const summary = summaries[channelId];
    const sport = getSportVisualMeta(
      act.category,
      act.customSportName,
      act.title
    );
    const SportIcon = sport.icon;
    // 跨年度活動顯示年份，避免日期混淆
    const includeYear = act.eventDate.getFullYear() !== currentYear;

    return (
      <ChatListItem
        key={act.id}
        title={summary?.name || act.title}
        subtitle={`${sport.label} · ${formatActivityDateRange(act.eventDate, act.endDate, includeYear)}`}
        badgeText={act.completed ? '已完賽' : undefined}
        lastMessageSender={summary?.lastMessageSenderName}
        lastMessageText={summary?.lastMessageText}
        lastMessageAt={summary?.lastMessageAt}
        hasUnread={hasUnread(channelId)}
        isActive={activeChannelId === channelId}
        avatar={
          <div
            style={{
              backgroundColor: sport.bgColor,
              color: sport.textColor,
            }}
            className="flex h-10 w-10 items-center justify-center rounded-[10px]"
          >
            <SportIcon className="h-[18px] w-[18px]" strokeWidth={2} />
          </div>
        }
        onSelect={() => onSelectActivity(act)}
        onDelete={() => onDeleteThread(act)}
      />
    );
  };

  return (
    <div className="thin-scrollbar flex-1 overflow-y-auto bg-[var(--color-bg-page)] px-4 py-3.5 sm:px-5">
      <div className="mx-auto max-w-2xl space-y-4">
        {/* 低視覺權重搜尋欄 */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
            strokeWidth={2}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜尋聊天室或活動討論…"
            aria-label="搜尋聊天室或活動討論"
            className="h-10 w-full rounded-[10px] border border-transparent bg-[var(--color-bg-subtle)] pl-9 pr-9 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] transition focus:border-[var(--color-border-strong)] focus:bg-[var(--color-bg-card)] focus:outline-none sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="清除搜尋"
              className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-white/70"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 1. 置頂主要群組聊天室（明確標示成員數語意） */}
        {lobbyMatches && (
          <section className="space-y-1.5">
            <p className="px-0.5 text-xs font-semibold text-[var(--color-text-secondary)]">
              主要群組
            </p>
            <div className="overflow-hidden rounded-[12px] bg-[var(--color-bg-card)]">
              <ChatListItem
                title={lobbyTitle}
                metaLabel={`${memberCount} 位成員`}
                subtitle="全員同步賽事、裝備與集合資訊"
                pinned
                lastMessageSender={lobbySummary?.lastMessageSenderName}
                lastMessageText={lobbySummary?.lastMessageText}
                lastMessageAt={lobbySummary?.lastMessageAt}
                hasUnread={hasUnread(LOBBY_CHANNEL_ID)}
                isActive={activeChannelId === LOBBY_CHANNEL_ID}
                avatar={
                  <UserAvatar
                    user={{
                      displayName: lobbyTitle,
                      avatarType: lobbyMeta.avatarType,
                      avatarValue: lobbyMeta.avatarValue,
                    }}
                    size="md"
                  />
                }
                onSelect={onSelectLobby}
              />
            </div>
          </section>
        )}

        {/* 2. 進行中活動討論串 */}
        <section className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
              活動討論串
            </p>
            <span className="tabular-nums text-[11px] font-medium text-[var(--color-text-secondary)]">
              {activeThreads.length} 個
            </span>
          </div>

          {activeThreads.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title={
                normalizedQuery
                  ? '找不到符合的討論串'
                  : '目前沒有進行中的活動討論串'
              }
              description={
                normalizedQuery
                  ? '試試其他關鍵字，或清除搜尋條件。'
                  : '建立新活動後，專屬討論串會自動出現在這裡。'
              }
            />
          ) : (
            <div className="divide-y divide-[var(--color-border)] overflow-hidden rounded-[12px] bg-[var(--color-bg-card)]">
              {activeThreads.map(renderActivityRow)}
            </div>
          )}
        </section>

        {/* 3. 已完賽活動歸檔檢視 */}
        {archivedThreads.length > 0 && (
          <section className="space-y-1.5">
            <button
              type="button"
              onClick={() => setArchiveOpen((prev) => !prev)}
              aria-expanded={archiveOpen || Boolean(normalizedQuery)}
              className="flex min-h-[44px] w-full items-center justify-between rounded-[12px] bg-[var(--color-bg-card)] px-3.5 py-2 text-left transition hover:bg-neutral-50"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                <Archive className="h-4 w-4" strokeWidth={2} />
                <span>已完賽歸檔</span>
                <span className="tabular-nums rounded-full bg-[var(--color-bg-page)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-primary)]">
                  {archivedThreads.length}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-secondary)] transition-transform ${
                  archiveOpen || normalizedQuery ? 'rotate-180' : ''
                }`}
              />
            </button>

            {(archiveOpen || normalizedQuery) && (
              <div className="divide-y divide-[var(--color-border)] overflow-hidden rounded-[12px] bg-[var(--color-bg-card)]">
                {archivedThreads.map(renderActivityRow)}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
