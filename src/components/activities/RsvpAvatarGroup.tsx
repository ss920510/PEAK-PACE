import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  RSVP_META,
  type RsvpEntry,
  type RsvpStatus,
  type UserProfile,
} from '../../types/models';
import { UserAvatar } from '../profile/UserAvatar';

interface RsvpAvatarGroupProps {
  rsvps: Record<string, RsvpEntry>;
  usersById: Record<string, UserProfile>;
  defaultExpanded?: boolean;
}

const STATUS_ORDER: RsvpStatus[] = ['going', 'maybe', 'not_going'];

export function RsvpAvatarGroup({
  rsvps,
  usersById,
  defaultExpanded = false,
}: RsvpAvatarGroupProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const grouped: Record<RsvpStatus, string[]> = {
    going: [],
    maybe: [],
    not_going: [],
  };

  for (const [uid, entry] of Object.entries(rsvps)) {
    if (entry.status in grouped) {
      grouped[entry.status].push(uid);
    }
  }

  const totalResponded =
    grouped.going.length + grouped.maybe.length + grouped.not_going.length;

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setExpanded((prev) => !prev);
        }}
        className="flex min-h-[38px] w-full flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1.5 text-left transition hover:border-[#D4D4D8]"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {STATUS_ORDER.map((status) => {
            const uids = grouped[status];
            if (uids.length === 0) return null;
            const meta = RSVP_META[status];
            return (
              <div key={status} className="inline-flex items-center gap-1.5">
                <span
                  className={`tabular-nums text-xs font-medium ${
                    status === 'going'
                      ? 'text-[var(--accent-track)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {meta.shortLabel} {uids.length}
                </span>
                <div className="flex -space-x-1.5">
                  {uids.slice(0, 5).map((uid) => (
                    <UserAvatar
                      key={uid}
                      user={usersById[uid]}
                      size="xs"
                      className="ring-1 ring-white"
                    />
                  ))}
                  {uids.length > 5 && (
                    <span className="tabular-nums inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white text-[10px] font-semibold text-[var(--text-secondary)]">
                      +{uids.length - 5}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {totalResponded === 0 && (
            <span className="text-xs text-[var(--text-secondary)]">
              尚無成員表態
            </span>
          )}
        </div>

        {totalResponded > 0 && (
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            {expanded ? '收合' : '名單'}
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        )}
      </button>

      {expanded && totalResponded > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="space-y-2 rounded-[8px] border border-[var(--border-subtle)] bg-white p-2.5"
        >
          {STATUS_ORDER.map((status) => {
            const uids = grouped[status];
            if (uids.length === 0) return null;
            const meta = RSVP_META[status];
            return (
              <div key={status} className="space-y-1">
                <div className="tabular-nums text-[11px] font-semibold text-[var(--text-secondary)]">
                  {meta.label}（{uids.length}）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {uids.map((uid) => {
                    const member = usersById[uid];
                    return (
                      <span
                        key={uid}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] py-0.5 pl-0.5 pr-2 text-xs font-medium text-[var(--text-primary)]"
                      >
                        <UserAvatar user={member} size="xs" />
                        <span className="max-w-[110px] truncate">
                          {member?.displayName || '成員'}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
