import { useState } from 'react';
import { Check, Clock, UserPlus, X } from 'lucide-react';
import type { Activity, UserProfile } from '../../types/models';
import { UserAvatar } from '../profile/UserAvatar';

interface InviteCompanionModalProps {
  activity: Activity | null;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  onClose: () => void;
  onInvite: (activityId: string, targetUid: string) => Promise<void>;
}

export function InviteCompanionModal({
  activity,
  currentUid,
  usersById,
  onClose,
  onInvite,
}: InviteCompanionModalProps) {
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!activity) return null;

  const otherMembers = Object.values(usersById).filter(
    (u) => u.uid !== currentUid
  );

  const handleInvite = async (targetUid: string) => {
    setError(null);
    setBusyUid(targetUid);
    try {
      await onInvite(activity.id, targetUid);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '發送邀請失敗，請稍後再試。'
      );
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-companion-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] sm:max-w-md sm:rounded-[8px]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[var(--accent-track)]" />
            <h2
              id="invite-companion-title"
              className="text-base font-bold text-[var(--text-primary)]"
            >
              邀請同行朋友
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉邀請視窗"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="thin-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pt-4 safe-pb">
          <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5">
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {activity.title}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              邀請一起完賽的朋友加入；對方於「我的」頁面點選「接受」後，將自動同步至他的完賽紀錄。
            </p>
          </div>

          {error && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[var(--alert-deadline)]">
              {error}
            </div>
          )}

          {otherMembers.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
              目前沒有其他群組成員可邀請。
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] rounded-[8px] border border-[var(--border-subtle)] bg-white">
              {otherMembers.map((member) => {
                const isAlreadyGoing =
                  activity.rsvps[member.uid]?.status === 'going';
                const invite = activity.completionInvites?.[member.uid];
                const isPending = invite?.status === 'pending';
                const isDeclined = invite?.status === 'declined';
                const isBusy = busyUid === member.uid;

                return (
                  <div
                    key={member.uid}
                    className="flex items-center justify-between gap-3 px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar user={member} size="sm" />
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {member.displayName}
                      </span>
                    </div>

                    {isAlreadyGoing ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-[#047857]/30 bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857]">
                        <Check className="h-3.5 w-3.5" />
                        已共同完賽
                      </span>
                    ) : isPending ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                        <Clock className="h-3.5 w-3.5" />
                        待對方確認
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleInvite(member.uid)}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[6px] bg-[var(--accent-track)] px-3 text-xs font-semibold text-white transition hover:bg-[var(--accent-track-hover)] disabled:opacity-50"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        {isBusy
                          ? '送出中…'
                          : isDeclined
                            ? '重新邀請'
                            : '邀請加入'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
