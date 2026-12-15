import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MoreHorizontal, Pin, Trash2 } from 'lucide-react';
import { formatChatTimestamp } from '../../lib/dateUtils';

interface ChatListItemProps {
  title: string;
  subtitle?: string;
  avatar: ReactNode;
  pinned?: boolean;
  badgeText?: string;
  lastMessageSender?: string | null;
  lastMessageText?: string | null;
  lastMessageAt?: Date | null;
  unreadCount?: number;
  isActive?: boolean;
  onSelect: () => void;
  onDelete?: () => void;
}

export function ChatListItem({
  title,
  subtitle,
  avatar,
  pinned = false,
  badgeText,
  lastMessageSender,
  lastMessageText,
  lastMessageAt,
  unreadCount = 0,
  isActive = false,
  onSelect,
  onDelete,
}: ChatListItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const hasMessage = Boolean(lastMessageText);

  return (
    <div
      className={`relative flex min-h-[72px] items-center gap-1 pr-2 transition ${
        isActive ? 'bg-[var(--color-bg-page)]' : 'hover:bg-[var(--color-bg-page)]/60'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex min-h-[72px] min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-1 text-left"
      >
        <div className="shrink-0">{avatar}</div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              {pinned && (
                <Pin
                  className="h-3 w-3 shrink-0 text-[var(--color-brand)]"
                  strokeWidth={2.3}
                />
              )}
              <p className="truncate text-sm font-bold text-[var(--color-text-primary)]">
                {title}
              </p>
              {badgeText && (
                <span className="shrink-0 rounded-[5px] bg-[var(--status-success-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--status-success)]">
                  {badgeText}
                </span>
              )}
            </div>

            {lastMessageAt && (
              <span className="tabular-nums shrink-0 text-[11px] font-medium text-[var(--color-text-secondary)]">
                {formatChatTimestamp(lastMessageAt)}
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="min-w-0 flex-1 truncate text-xs text-[var(--color-text-secondary)]">
              {hasMessage ? (
                <>
                  {lastMessageSender && (
                    <span className="font-semibold text-[var(--color-text-primary)]">
                      {lastMessageSender}：
                    </span>
                  )}
                  <span>{lastMessageText}</span>
                </>
              ) : (
                <span>{subtitle || '尚無訊息'}</span>
              )}
            </p>

            {unreadCount > 0 && (
              <span className="tabular-nums inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-accessible)] px-1.5 text-[11px] font-bold leading-none text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
        </div>
      </button>

      {/* 更多選單：取代直接外露的垃圾桶按鈕 */}
      {onDelete && (
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            aria-label={`${title} 更多選項`}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]"
          >
            <MoreHorizontal className="h-4 w-4" strokeWidth={2} />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-30 mt-1 w-36 overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-white p-1 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  onDelete();
                }}
                className="flex min-h-[40px] w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-xs font-semibold text-[var(--status-danger)] transition hover:bg-[var(--status-danger-bg)]"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>移除討論串</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
