import { CornerUpLeft } from 'lucide-react';
import { formatChatTimestamp } from '../../lib/dateUtils';
import type { ChatMessage, UserProfile } from '../../types/models';
import { UserAvatar } from '../profile/UserAvatar';

interface MessageBubbleProps {
  message: ChatMessage;
  sender?: UserProfile;
  isOwn: boolean;
  onReply: (message: ChatMessage, senderDisplayName: string) => void;
  onPreviewImage: (imageUrl: string) => void;
}

export function MessageBubble({
  message,
  sender,
  isOwn,
  onReply,
  onPreviewImage,
}: MessageBubbleProps) {
  const displayName = sender?.displayName || message.senderNameSnapshot;
  const hasReply = Boolean(message.replyToId);
  const hasImage = Boolean(
    message.imageUrl && message.imageUrl.startsWith('data:image/')
  );

  return (
    <div
      className={`group flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {!isOwn && (
        <UserAvatar user={sender} fallbackName={displayName} size="sm" />
      )}

      <div
        className={`flex max-w-[80%] flex-col ${isOwn ? 'items-end' : 'items-start'}`}
      >
        {!isOwn && (
          <span className="mb-1 px-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            {displayName}
          </span>
        )}

        <div
          className={`overflow-hidden rounded-[8px] px-3 py-2 text-sm leading-relaxed ${
            isOwn
              ? 'bg-[var(--text-primary)] text-white'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)]'
          }`}
        >
          {/* 回覆引用預覽區塊 */}
          {hasReply && (
            <div
              className={`mb-2 rounded-[4px] border-l-2 px-2 py-1 text-xs ${
                isOwn
                  ? 'border-[var(--accent-track)] bg-white/10 text-zinc-200'
                  : 'border-[var(--accent-track)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
              }`}
            >
              <p className="font-semibold">
                {message.replyToSenderName || '成員'}
              </p>
              <p className="truncate opacity-90">
                {message.replyToText || '[照片]'}
              </p>
            </div>
          )}

          {/* 照片附件 */}
          {hasImage && message.imageUrl && (
            <button
              type="button"
              onClick={() => onPreviewImage(message.imageUrl!)}
              aria-label="放大檢視照片"
              className={`block overflow-hidden rounded-[6px] ${
                message.text ? 'mb-2' : ''
              }`}
            >
              <img
                src={message.imageUrl}
                alt="聊天室照片"
                className="max-h-60 max-w-full rounded-[6px] object-cover"
              />
            </button>
          )}

          {/* 純文字內容 */}
          {message.text && (
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          )}
        </div>

        {/* 時間與單則回覆按鈕 */}
        <div
          className={`mt-1 flex items-center gap-2 px-0.5 ${
            isOwn ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <span className="tabular-nums text-[11px] text-[var(--text-secondary)]">
            {formatChatTimestamp(message.createdAt)}
          </span>
          <button
            type="button"
            onClick={() => onReply(message, displayName)}
            aria-label={`回覆 ${displayName} 的訊息`}
            className="inline-flex items-center gap-0.5 rounded-[4px] px-1 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <CornerUpLeft className="h-3 w-3" />
            <span>回覆</span>
          </button>
        </div>
      </div>
    </div>
  );
}
