import { Check, HelpCircle, X } from 'lucide-react';
import { RSVP_META, type RsvpStatus } from '../../types/models';

interface RsvpSelectorProps {
  currentStatus?: RsvpStatus;
  disabled?: boolean;
  counts?: Record<RsvpStatus, number>;
  onSelect: (status: RsvpStatus) => void;
}

const ORDER: RsvpStatus[] = ['going', 'maybe', 'not_going'];

export function RsvpSelector({
  currentStatus,
  disabled = false,
  counts,
  onSelect,
}: RsvpSelectorProps) {
  return (
    <div
      className="grid grid-cols-3 gap-1.5"
      role="group"
      aria-label="切換個人狀態"
    >
      {ORDER.map((status) => {
        const meta = RSVP_META[status];
        const isActive = currentStatus === status;
        const count = counts?.[status];

        const Icon =
          status === 'going' ? Check : status === 'maybe' ? HelpCircle : X;

        return (
          <button
            key={status}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(status);
            }}
            className={`inline-flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-[8px] border px-2 py-2 text-xs font-semibold transition disabled:opacity-60 sm:text-sm ${
              isActive ? meta.activeClass : meta.idleClass
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span>{meta.label}</span>
            {typeof count === 'number' && count > 0 && (
              <span
                className={`tabular-nums text-[11px] ${
                  isActive
                    ? status === 'not_going'
                      ? 'text-[var(--text-secondary)]'
                      : 'text-white/85'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
