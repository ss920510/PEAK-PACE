import {
  getActivityChannelId,
  type Activity,
} from '../../types/models';
import { ChatPanel } from '../chat/ChatPanel';

interface ActivityDetailSheetProps {
  activity: Activity | null;
  onClose: () => void;
  onDeleteThread?: (activity: Activity) => void;
}

export function ActivityDetailSheet({
  activity,
  onClose,
  onDeleteThread,
}: ActivityDetailSheetProps) {
  if (!activity) return null;

  const statusBadge = activity.completed
    ? activity.category === 'hiking'
      ? '已完登'
      : '已完賽'
    : undefined;

  return (
    <div className="fixed inset-0 z-40 !m-0 flex h-[100dvh] flex-col overflow-hidden bg-[var(--color-bg-card)] lg:hidden">
      <div className="min-h-0 flex-1">
        <ChatPanel
          channelId={getActivityChannelId(activity.id)}
          title={activity.title}
          statusBadge={statusBadge}
          isCompletedActivity={Boolean(activity.completed)}
          useSafeTop={true}
          useSafeBottom={true}
          onBack={onClose}
          onDeleteThread={
            onDeleteThread ? () => onDeleteThread(activity) : undefined
          }
        />
      </div>
    </div>
  );
}
