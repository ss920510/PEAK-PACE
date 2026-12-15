import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  RSVP_META,
  type RsvpEntry,
  type RsvpStatus,
  type UserProfile,
} from '../../types/models';
import { UserAvatar } from '../profile/UserAvatar';

interface ParticipantAvatarGroupProps {
  rsvps: Record<string, RsvpEntry>;
  usersById: Record<string, UserProfile>;
  maxVisible?: number;
  surface?: 'light' | 'dark';
  expandable?: boolean;
  defaultExpanded?: boolean;
  summaryText?: string;
}

const STATUS_ORDER: RsvpStatus[] = ['going', 'maybe', 'not_going'];

export function ParticipantAvatarGroup({
  rsvps,
  usersById,
  maxVisible = 5,
  surface = 'light',
  expandable = false,
  defaultExpanded = false,
  summaryText,
}: ParticipantAvatarGroupProps) {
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

  const goingUids = grouped.going;
  const maybeCount = grouped.maybe.length;
  const totalResponded =
    goingUids.length + maybeCount + grouped.not_going.length;

  const ringClass = surface === 'dark' ? 'ring-2 ring-[#171717]' : 'ring-2 ring-white';

  const compactRow = (
    <div className="flex min-w-0 items-center gap-2.5">
      {goingUids.length > 0 && (
        <div className="flex shrink-0 -space-x-2">
          {goingUids.slice(0, maxVisible).map((uid) => (
            <UserAvatar
              key={uid}
              user={usersById[uid]}
              size="xs"
              className={ringClass}
            />
          ))}
          {goingUids.length > maxVisible && (
            <span
              className={`tabular-nums inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${ringClass} ${
                surface === 'dark'
                  ? 'bg-neutral-800 text-neutral-200'
                  : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]'
              }`}
            >
              +{goingUids.length - maxVisible}
            </span>
          )}
        </div>
      )}

      <span
        className={`tabular-nums truncate text-xs font-medium ${
          surface === 'dark'
            ? 'text-neutral-300'
            : 'text-[var(--color-text-secondary)]'
        }`}
      >
        {summaryText ??
          (goingUids.length > 0
            ? `${goingUids.length} 人同行${maybeCount > 0 ? ` · ${maybeCount} 人觀望` : ''}`
            : maybeCount > 0
              ? `${maybeCount} 人觀望`
              : '尚無夥伴表態')}
      </span>
    </div>
  );

  if (!expandable) {
    return compactRow;
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setExpanded((prev) => !prev);
        }}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[10px] bg-[var(--color-bg-page)] px-3 py-2 text-left transition hover:bg-[var(--color-bg-subtle)]"
      >
        {compactRow}
        {totalResponded > 0 && (
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--color-text-secondary)]">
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
          className="space-y-3 rounded-[12px] border border-[var(--color-border)] bg-white p-3.5"
        >
          {STATUS_ORDER.map((status) => {
            const uids = grouped[status];
            if (uids.length === 0) return null;
            const meta = RSVP_META[status];
            return (
              <div key={status} className="space-y-1.5">
                <p className="tabular-nums text-xs font-semibold text-[var(--color-text-secondary)]">
                  {meta.label}（{uids.length}）
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {uids.map((uid) => {
                    const member = usersById[uid];
                    return (
                      <span
                        key={uid}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bg-page)] py-1 pl-1 pr-2.5 text-xs font-medium text-[var(--color-text-primary)]"
                      >
                        <UserAvatar user={member} size="xs" />
                        <span className="max-w-[120px] truncate">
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
