import { Calendar, Clock, MapPin } from 'lucide-react';
import {
  getActivityChannelId,
  type Activity,
  type RsvpStatus,
} from '../../types/models';
import {
  formatActivityDateTime,
  formatDateOnly,
  getDeadlineCountdown,
} from '../../lib/dateUtils';
import { RsvpSelector } from './RsvpSelector';
import { ChatPanel } from '../chat/ChatPanel';

interface ActivityDetailSheetProps {
  activity: Activity | null;
  currentUid: string;
  rsvpBusy?: boolean;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onClose: () => void;
}

export function ActivityDetailSheet({
  activity,
  currentUid,
  rsvpBusy = false,
  onSelectRsvp,
  onClose,
}: ActivityDetailSheetProps) {
  if (!activity) return null;

  const myStatus = activity.rsvps[currentUid]?.status;
  const deadlineInfo = activity.registrationDeadline
    ? getDeadlineCountdown(activity.registrationDeadline)
    : null;

  return (
    <div className="fixed inset-0 z-40 !m-0 flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg-card)] lg:hidden">
      <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 safe-pt">
        <div className="tabular-nums flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
            <Calendar className="h-3.5 w-3.5" />
            {formatActivityDateTime(activity.eventDate)}
          </span>
          {activity.registrationDeadline && deadlineInfo && (
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                deadlineInfo.isUrgent
                  ? 'text-[var(--alert-deadline)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              截止 {formatDateOnly(activity.registrationDeadline)}（
              {deadlineInfo.label}）
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {activity.location}
          </span>
        </div>
        <div className="mt-2.5">
          <RsvpSelector
            currentStatus={myStatus}
            disabled={rsvpBusy}
            onSelect={(status) => onSelectRsvp(activity.id, status)}
          />
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <ChatPanel
          channelId={getActivityChannelId(activity.id)}
          title={activity.title}
          subtitle="此項目專屬討論串"
          useSafeBottom={true}
          onBack={onClose}
        />
      </div>
    </div>
  );
}
