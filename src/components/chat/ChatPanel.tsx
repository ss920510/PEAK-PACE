import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useUsers } from '../../contexts/UsersContext';
import { markChannelRead, useChatMessages } from '../../hooks/useChatMessages';
import { LOBBY_CHANNEL_ID, type ChatMessage } from '../../types/models';
import { MessageBubble } from './MessageBubble';
import { ChatInputBar, type ReplyDraft } from './ChatInputBar';
import { ChatMembersModal } from './ChatMembersModal';
import { GroupAvatarModal } from './GroupAvatarModal';
import { UserAvatar } from '../profile/UserAvatar';

interface ChatPanelProps {
  channelId: string;
  title: string;
  statusBadge?: string;
  isCompletedActivity?: boolean;
  useSafeTop?: boolean;
  useSafeBottom?: boolean;
  onBack?: () => void;
  onDeleteThread?: () => void;
}

export function ChatPanel({
  channelId,
  title,
  statusBadge,
  isCompletedActivity = false,
  useSafeTop = false,
  useSafeBottom = false,
  onBack,
  onDeleteThread,
}: ChatPanelProps) {
  const { profile } = useAuth();
  const { usersById, memberCount, addMember, renameMember, removeMember } =
    useUsers();
  const {
    messages,
    customChannelName,
    channelAvatar,
    loading,
    error,
    hasMore,
    loadMore,
    sendMessage,
    renameChannel,
    updateChannelAvatar,
  } = useChatMessages(channelId);

  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ReplyDraft | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // 行內更改聊天室名稱狀態
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [savingTitle, setSavingTitle] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const displayTitle = customChannelName || title;

  useEffect(() => {
    setReplyingTo(null);
    setEditingTitle(false);
    setMoreMenuOpen(false);
  }, [channelId]);

  useEffect(() => {
    if (channelId) {
      markChannelRead(channelId, Date.now());
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, channelId]);

  const isLobby = channelId === LOBBY_CHANNEL_ID;

  const handleStartEditTitle = () => {
    setTitleDraft(displayTitle);
    setEditingTitle(true);
  };

  const handleSaveTitle = async () => {
    const clean = titleDraft.trim();
    if (!clean || savingTitle) return;
    setSavingTitle(true);
    try {
      await renameChannel(clean);
      setEditingTitle(false);
    } finally {
      setSavingTitle(false);
    }
  };

  const handleReplyMessage = (
    msg: ChatMessage,
    senderDisplayName: string
  ) => {
    const preview = msg.text.trim()
      ? msg.text.trim().slice(0, 60)
      : msg.imageUrl
        ? '[照片]'
        : '';
    setReplyingTo({
      id: msg.id,
      senderName: senderDisplayName,
      previewText: preview,
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--bg-page)]">
      {/* 頻道標頭（僅保留返回、群組頭貼、聊天室名稱、低權重完成狀態與成員入口） */}
      <div
        className={`flex shrink-0 items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg-card)] px-3.5 py-2.5 ${
          useSafeTop ? 'safe-pt' : ''
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="返回"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--bg-page)]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          {isLobby && (
            <button
              type="button"
              onClick={() => setAvatarModalOpen(true)}
              aria-label="更換群組頭貼"
              title="更換群組頭貼"
              className="group relative shrink-0 rounded-full transition hover:opacity-90"
            >
              <UserAvatar
                user={{
                  displayName: displayTitle,
                  avatarType: channelAvatar.avatarType,
                  avatarValue: channelAvatar.avatarValue,
                }}
                size="sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-[var(--text-primary)] text-white">
                <Camera className="h-2.5 w-2.5" strokeWidth={2.2} />
              </span>
            </button>
          )}

          <div className="min-w-0 flex-1">
            {editingTitle ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  maxLength={30}
                  autoFocus
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleSaveTitle();
                    } else if (e.key === 'Escape') {
                      setEditingTitle(false);
                    }
                  }}
                  aria-label="修改聊天室名稱"
                  className="h-8 min-w-0 flex-1 rounded-[6px] border border-[var(--text-primary)] bg-white px-2 text-sm font-bold text-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingTitle || !titleDraft.trim()}
                  onClick={() => void handleSaveTitle()}
                  aria-label="儲存聊天室名稱"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[var(--accent-track)] text-white disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTitle(false)}
                  aria-label="取消修改名稱"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex min-w-0 items-center gap-1.5">
                <h2 className="tabular-nums truncate text-sm font-bold text-[var(--color-text-primary)]">
                  {isLobby ? `${displayTitle} (${memberCount})` : displayTitle}
                </h2>
                {!isLobby && statusBadge && (
                  <span className="shrink-0 rounded-[5px] bg-[var(--status-success-bg)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--status-success)]">
                    {statusBadge}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleStartEditTitle}
                  aria-label="更改聊天室名稱"
                  title="更改聊天室名稱"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {!editingTitle && (
          <div className="relative flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMembersModalOpen(true)}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[var(--color-border)] bg-white px-3 text-xs font-semibold text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-page)]"
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>成員</span>
            </button>

            {!isLobby && onDeleteThread && (
              <>
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen((prev) => !prev)}
                  aria-label="聊天室更多設定"
                  aria-expanded={moreMenuOpen}
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-page)] hover:text-[var(--color-text-primary)]"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                {moreMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-30 mt-1.5 w-40 rounded-[10px] border border-[var(--color-border)] bg-white p-1 shadow-lg"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        onDeleteThread();
                      }}
                      className="flex min-h-[40px] w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-xs font-semibold text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)]"
                    >
                      <Trash2 className="h-3.5 w-3.5 shrink-0" />
                      <span>移除此討論串</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* 訊息捲動區 */}
      <div className="thin-scrollbar flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5">
        {hasMore && (
          <div className="flex justify-center pb-1">
            <button
              type="button"
              onClick={loadMore}
              className="min-h-[34px] rounded-[8px] border border-[var(--border-subtle)] bg-white px-3.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[#D4D4D8] hover:text-[var(--text-primary)]"
            >
              載入更早訊息
            </button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-10 text-[var(--text-secondary)]">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p className="mt-2 text-xs">載入訊息中…</p>
          </div>
        )}

        {error && (
          <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-[var(--alert-deadline)]">
            {error}
          </div>
        )}

        {!loading && !error && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center text-[var(--color-text-secondary)]">
            <MessageSquare className="h-8 w-8 stroke-[1.5]" />
            <p className="mt-2 text-sm font-semibold text-[var(--color-text-primary)]">
              {isLobby
                ? '聊天室尚無訊息'
                : isCompletedActivity
                  ? '一起回顧這段旅程'
                  : '尚未有討論訊息'}
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {isLobby
                ? '確認賽事行程、配速或裝備可直接在此同步。'
                : isCompletedActivity
                  ? '分享活動照片、心得與難忘的回憶。'
                  : '一起討論行程、裝備與出發準備。'}
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            sender={usersById[msg.senderId]}
            isOwn={msg.senderId === profile?.uid}
            onReply={handleReplyMessage}
            onPreviewImage={setPreviewImageUrl}
          />
        ))}

        <div ref={bottomRef} />
      </div>

      <ChatInputBar
        placeholder={isLobby ? '在聊天室傳送訊息…' : '在此項目討論串留言…'}
        useSafeBottom={useSafeBottom}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        onSend={sendMessage}
      />

      {profile && (
        <ChatMembersModal
          open={membersModalOpen}
          currentUid={profile.uid}
          members={Object.values(usersById)}
          onClose={() => setMembersModalOpen(false)}
          onAddMember={addMember}
          onRenameMember={renameMember}
          onRemoveMember={removeMember}
        />
      )}

      {isLobby && (
        <GroupAvatarModal
          open={avatarModalOpen}
          groupName={displayTitle}
          avatarType={channelAvatar.avatarType}
          avatarValue={channelAvatar.avatarValue}
          onClose={() => setAvatarModalOpen(false)}
          onSave={updateChannelAvatar}
        />
      )}

      {/* 聊天室照片大圖檢視 */}
      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImageUrl(null)}
            aria-label="關閉大圖檢視"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={previewImageUrl}
            alt="放大檢視照片"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] max-w-full rounded-[8px] object-contain"
          />
        </div>
      )}
    </div>
  );
}
