import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { CornerUpLeft, ImagePlus, Loader2, Send, X } from 'lucide-react';
import { compressChatImageToDataUrl } from '../../lib/avatarCompressor';
import type { SendMessagePayload } from '../../hooks/useChatMessages';

export interface ReplyDraft {
  id: string;
  senderName: string;
  previewText: string;
}

interface ChatInputBarProps {
  placeholder?: string;
  disabled?: boolean;
  useSafeBottom?: boolean;
  replyingTo?: ReplyDraft | null;
  onCancelReply?: () => void;
  onSend: (payload: SendMessagePayload) => Promise<void>;
}

export function ChatInputBar({
  placeholder = '輸入訊息（Enter 傳送）',
  disabled = false,
  useSafeBottom = false,
  replyingTo = null,
  onCancelReply,
  onSend,
}: ChatInputBarProps) {
  const [text, setText] = useState('');
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (replyingTo) {
      textareaRef.current?.focus();
    }
  }, [replyingTo]);

  const handleSelectPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setCompressing(true);
    try {
      const dataUrl = await compressChatImageToDataUrl(file);
      setPendingImageUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '照片處理失敗，請更換一張再試。'
      );
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const submitMessage = async () => {
    const trimmed = text.trim();
    if ((!trimmed && !pendingImageUrl) || sending || compressing || disabled) {
      return;
    }

    setSending(true);
    setError(null);
    try {
      await onSend({
        text: trimmed,
        imageUrl: pendingImageUrl,
        replyToId: replyingTo?.id ?? null,
        replyToSenderName: replyingTo?.senderName ?? null,
        replyToText: replyingTo?.previewText ?? null,
      });
      setText('');
      setPendingImageUrl(null);
      onCancelReply?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '傳送失敗，請確認網路連線。'
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submitMessage();
    }
  };

  const canSend =
    !disabled &&
    !sending &&
    !compressing &&
    (Boolean(text.trim()) || Boolean(pendingImageUrl));

  return (
    <form
      onSubmit={handleSubmit}
      className={`shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 pt-3 ${
        useSafeBottom ? 'safe-pb' : 'pb-[calc(16px+env(safe-area-inset-bottom,0px))]'
      }`}
    >
      {error && (
        <p className="mb-2 text-xs font-medium text-[var(--alert-deadline)]">
          {error}
        </p>
      )}

      {/* 回覆個別訊息狀態條 */}
      {replyingTo && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-[6px] border border-[var(--border-subtle)] border-l-2 border-l-[var(--accent-track)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <CornerUpLeft className="h-3.5 w-3.5 shrink-0 text-[var(--accent-track)]" />
            <span className="truncate text-[var(--text-secondary)]">
              回覆{' '}
              <strong className="font-semibold text-[var(--text-primary)]">
                {replyingTo.senderName}
              </strong>
              ：{replyingTo.previewText}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            aria-label="取消回覆"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 待傳送照片預覽條 */}
      {pendingImageUrl && (
        <div className="mb-2 flex items-center gap-2.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-2">
          <img
            src={pendingImageUrl}
            alt="待傳送照片預覽"
            className="h-12 w-12 shrink-0 rounded-[4px] object-cover"
          />
          <span className="flex-1 truncate text-xs font-medium text-[var(--text-secondary)]">
            已準備好傳送照片（可搭配文字說明）
          </span>
          <button
            type="button"
            onClick={() => setPendingImageUrl(null)}
            aria-label="移除待傳送照片"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-white hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleSelectPhoto}
          className="hidden"
        />

        <button
          type="button"
          disabled={disabled || sending || compressing}
          onClick={() => fileInputRef.current?.click()}
          aria-label="傳送照片"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-white text-[var(--text-primary)] transition hover:bg-[var(--bg-page)] disabled:opacity-50"
        >
          {compressing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          maxLength={500}
          value={text}
          disabled={disabled || sending}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="max-h-28 min-h-[44px] flex-1 resize-none rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--text-primary)] focus:bg-white focus:outline-none"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="傳送訊息"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent-track)] text-white transition hover:bg-[var(--accent-track-hover)] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[var(--text-secondary)]"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
