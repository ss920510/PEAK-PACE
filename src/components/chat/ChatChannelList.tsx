import { ChevronRight, Trash2 } from 'lucide-react';
import {
  LOBBY_CHANNEL_ID,
  SPORT_CATEGORIES,
  getActivityCategoryDisplayName,
  getActivityChannelId,
  type Activity,
} from '../../types/models';
import { useChannelMeta } from '../../hooks/useChatMessages';
import { formatActivityDateRange } from '../../lib/dateUtils';
import { CATEGORY_ICON_MAP } from '../activities/CategoryFilter';
import { UserAvatar } from '../profile/UserAvatar';

interface ChatChannelListProps {
  activities: Activity[];
  memberCount: number;
  activeChannelId: string | null;
  onSelectLobby: () => void;
  onSelectActivity: (activity: Activity) => void;
  onDeleteThread: (activity: Activity) => void;
}

export function ChatChannelList({
  activities,
  memberCount,
  activeChannelId,
  onSelectLobby,
  onSelectActivity,
  onDeleteThread,
}: ChatChannelListProps) {
  const lobbyMeta = useChannelMeta(LOBBY_CHANNEL_ID);
  const lobbyTitle = lobbyMeta.name || '聊天室';

  const sortedActivities = [...activities].sort(
    (a, b) => a.eventDate.getTime() - b.eventDate.getTime()
  );

  return (
    <div className="thin-scrollbar flex-1 overflow-y-auto bg-[var(--bg-page)] p-3.5">
      <div className="mx-auto max-w-2xl space-y-4">
        {/* 群組大廳 */}
        <section className="space-y-1.5">
          <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            主要聊天室
          </p>
          <button
            type="button"
            onClick={onSelectLobby}
            className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[8px] border bg-[var(--bg-card)] px-3.5 py-2.5 text-left transition ${
              activeChannelId === LOBBY_CHANNEL_ID
                ? 'border-[var(--accent-track)]'
                : 'border-[var(--border-subtle)] hover:border-[#D4D4D8]'
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <UserAvatar
                user={{
                  displayName: lobbyTitle,
                  avatarType: lobbyMeta.avatarType,
                  avatarValue: lobbyMeta.avatarValue,
                }}
                size="md"
              />
              <p className="tabular-nums truncate text-sm font-bold text-[var(--text-primary)]">
                {lobbyTitle} ({memberCount})
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          </button>
        </section>

        {/* 活動個別討論串列表 */}
        <section className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              活動個別討論串
            </p>
            <span className="tabular-nums text-[11px] font-medium text-[var(--text-secondary)]">
              {sortedActivities.length} 個
            </span>
          </div>

          {sortedActivities.length === 0 ? (
            <div className="rounded-[8px] border border-dashed border-[#D4D4D8] bg-[var(--bg-card)] px-4 py-8 text-center text-xs text-[var(--text-secondary)]">
              尚無活動討論串，新增活動後會自動顯示於此。
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              {sortedActivities.map((act) => {
                const channelId = getActivityChannelId(act.id);
                const isActive = activeChannelId === channelId;
                const catMeta = SPORT_CATEGORIES[act.category];
                const CategoryIcon = CATEGORY_ICON_MAP[act.category];
                const displayCategory = getActivityCategoryDisplayName(
                  act.category,
                  act.customSportName
                );

                return (
                  <div
                    key={act.id}
                    className={`flex min-h-[60px] items-center justify-between gap-1 pr-2 transition ${
                      isActive
                        ? 'bg-[var(--bg-page)]'
                        : 'hover:bg-[var(--bg-page)]/70'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectActivity(act)}
                      className="flex min-h-[60px] min-w-0 flex-1 items-center gap-3 py-2.5 pl-3.5 pr-1 text-left"
                    >
                      <div
                        style={{
                          backgroundColor: catMeta.bgVar,
                          color: catMeta.textVar,
                        }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px]"
                      >
                        <CategoryIcon className="h-4 w-4" strokeWidth={1.9} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                            {act.title}
                          </p>
                          {act.completed && (
                            <span className="shrink-0 rounded-[4px] bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold text-[#047857]">
                              已完賽
                            </span>
                          )}
                        </div>
                        <p className="tabular-nums mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                          {displayCategory} ·{' '}
                          {formatActivityDateRange(
                            act.eventDate,
                            act.endDate,
                            true
                          )}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteThread(act)}
                      aria-label={`刪除 ${act.title} 討論串`}
                      title="刪除討論串"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] text-[var(--text-secondary)] transition hover:bg-red-50 hover:text-[var(--alert-deadline)]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
