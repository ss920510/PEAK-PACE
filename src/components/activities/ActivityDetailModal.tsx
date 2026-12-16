import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageSquare,
  Mountain,
  Pencil,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  type Activity,
  type RsvpStatus,
  type UserProfile,
} from '../../types/models';
import { formatPeakBadge } from '../../data/taiwanPeaks';
import {
  formatActivityDateRange,
  formatDateOnly,
  getDeadlineCountdown,
} from '../../lib/dateUtils';
import { isActivityRsvpLocked } from '../../lib/sportMeta';
import { EventCategoryLabel } from '../ui/EventCategoryLabel';
import { ParticipationStatus } from '../ui/ParticipationStatus';
import { ParticipantAvatarGroup } from '../ui/ParticipantAvatarGroup';

interface ActivityDetailModalProps {
  activity: Activity | null;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  rsvpBusy?: boolean;
  dayContext?: {
    dateLabel: string;
    items: Activity[];
    onSelectActivity: (activity: Activity) => void;
  } | null;
  onClose: () => void;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onOpenComplete: (activity: Activity) => void;
  onOpenInviteCompanion?: (activity: Activity) => void;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
}

export function ActivityDetailModal({
  activity,
  currentUid,
  usersById,
  rsvpBusy = false,
  dayContext,
  onClose,
  onSelectRsvp,
  onOpenDiscussion,
  onOpenComplete,
  onOpenInviteCompanion,
  onEdit,
  onDelete,
}: ActivityDetailModalProps) {
  if (!activity) return null;

  const myStatus = activity.rsvps[currentUid]?.status;
  const isCreator = activity.createdBy === currentUid;
  const isHiking = activity.category === 'hiking';
  const completeLabel = isHiking ? '完登' : '完賽';

  const rsvpCounts: Record<RsvpStatus, number> = {
    going: 0,
    maybe: 0,
    not_going: 0,
  };
  for (const entry of Object.values(activity.rsvps)) {
    if (entry.status in rsvpCounts) {
      rsvpCounts[entry.status] += 1;
    }
  }

  const deadlineInfo = activity.registrationDeadline
    ? getDeadlineCountdown(activity.registrationDeadline)
    : null;

  const hasMultipleOnDay =
    dayContext && dayContext.items.length > 1;

  return (
    <div
      className="fixed inset-0 z-50 !m-0 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[16px] bg-[var(--color-bg-card)] shadow-xl sm:max-w-lg sm:rounded-[16px]"
      >
        {/* 頂部標題列 */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-4 py-3.5">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <EventCategoryLabel
              category={activity.category}
              customSportName={activity.customSportName}
              title={activity.title}
              size="md"
            />

            {isHiking && activity.peakInfo && (
              <span
                style={{
                  backgroundColor: 'var(--cat-hiking-bg)',
                  color: 'var(--cat-hiking-text)',
                }}
                className="tabular-nums inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-medium"
              >
                <Mountain className="h-3 w-3 shrink-0" strokeWidth={1.9} />
                <span>{formatPeakBadge(activity.peakInfo)}</span>
              </span>
            )}

            {activity.completed && (
              <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#047857]/35 bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                已{completeLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉活動詳細資料"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 若該日有多筆活動，頂部提供快速切換列 */}
        {hasMultipleOnDay && (
          <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2">
            <span className="tabular-nums shrink-0 text-[11px] font-semibold text-[var(--text-secondary)]">
              {dayContext.dateLabel}：
            </span>
            {dayContext.items.map((item) => {
              const active = item.id === activity.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => dayContext.onSelectActivity(item)}
                  className={`max-w-[160px] shrink-0 truncate rounded-[6px] border px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-white'
                      : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:border-[#D4D4D8]'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        )}

        {/* 內容捲動區 */}
        <div className="thin-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {activity.memoryPhotoUrl && (
            <div className="aspect-[16/9] w-full overflow-hidden rounded-[12px] bg-neutral-900">
              <img
                src={activity.memoryPhotoUrl}
                alt={`${activity.title} 紀念照片`}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div>
            <h2
              id="activity-detail-title"
              className="break-words text-lg font-bold leading-snug text-[var(--text-primary)]"
            >
              {activity.title}
            </h2>

            {/* 日期、截止日與地點 */}
            <div className="tabular-nums mt-3 space-y-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Calendar className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span className="shrink-0">活動日期</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {formatActivityDateRange(
                    activity.eventDate,
                    activity.endDate,
                    true
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Clock
                  className={`h-4 w-4 shrink-0 ${
                    !activity.completed && deadlineInfo?.isUrgent
                      ? 'text-[var(--alert-deadline)]'
                      : ''
                  }`}
                  strokeWidth={1.8}
                />
                <span className="shrink-0">報名／抽籤</span>
                {activity.registrationDeadline && deadlineInfo ? (
                  <span
                    className={`font-semibold ${
                      !activity.completed && deadlineInfo.isUrgent
                        ? 'text-[var(--alert-deadline)]'
                        : deadlineInfo.isExpired || activity.completed
                          ? 'text-[var(--text-secondary)] line-through'
                          : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {formatDateOnly(activity.registrationDeadline)}（
                    {deadlineInfo.label}）
                  </span>
                ) : (
                  <span>未設定期限</span>
                )}
              </div>

              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span className="shrink-0">集合地點</span>
                <span className="min-w-0 flex-1 break-words font-medium text-[var(--text-primary)]">
                  {activity.location}
                </span>
                {activity.locationUrl && (
                  <a
                    href={activity.locationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[var(--cat-marathon-text)] hover:underline"
                  >
                    地圖
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* 備註說明 */}
          {activity.description && (
            <div>
              <p className="mb-1 text-xs font-semibold text-[var(--text-secondary)]">
                活動備註
              </p>
              <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[var(--text-primary)]">
                {activity.description}
              </p>
            </div>
          )}

          {/* 完賽紀錄 */}
          {activity.completed && activity.completionNote && (
            <div className="tabular-nums flex items-center gap-2 rounded-[8px] border border-[#047857]/25 bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#047857]">
              <Award className="h-4 w-4 shrink-0" />
              <span>
                {completeLabel}紀錄：{activity.completionNote}
              </span>
            </div>
          )}

          {/* 三態參與意願切換（已完成或已取消活動鎖定隱藏，保留下方歷史名單） */}
          {!isActivityRsvpLocked(activity) && (
            <div>
              <p className="mb-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                我的群組參與意願
              </p>
              <ParticipationStatus
                currentStatus={myStatus}
                disabled={rsvpBusy}
                counts={rsvpCounts}
                mode="expanded"
                onSelect={(status) => onSelectRsvp(activity.id, status)}
              />
            </div>
          )}

          {/* 成員名單／實際同行夥伴（預設收合，關閉或切換活動時重置） */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--color-text-secondary)]">
              {activity.completed ? '實際同行夥伴' : '成員名單'}
            </p>
            <ParticipantAvatarGroup
              key={activity.id}
              rsvps={activity.rsvps}
              usersById={usersById}
              expandable
              defaultExpanded={false}
            />
          </div>
        </div>

        {/* 底部操作列：編輯／刪除 ＋ 標記完賽 ＋ 進入討論 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-4 py-3 safe-pb">
          <div className="flex items-center gap-1.5">
            {isCreator && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(activity);
                  }}
                  aria-label="編輯活動"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete(activity);
                  }}
                  aria-label="刪除活動"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:bg-red-50 hover:text-[var(--alert-deadline)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onOpenComplete(activity)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[8px] border px-3 text-xs font-semibold transition ${
                activity.completed
                  ? 'border-[#047857]/35 bg-[#ECFDF5] text-[#047857]'
                  : 'border-[var(--border-subtle)] bg-white text-[var(--text-primary)] hover:bg-[var(--bg-page)]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                {activity.completed
                  ? `編輯${completeLabel}`
                  : `標記${completeLabel}`}
              </span>
            </button>

            {activity.completed && onOpenInviteCompanion && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenInviteCompanion(activity);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[8px] border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-page)]"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" />
                <span>邀請朋友</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDiscussion(activity);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[var(--accent-track)] px-4 text-xs font-semibold text-white transition hover:bg-[var(--accent-track-hover)]"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span>活動討論</span>
          </button>
        </div>
      </div>
    </div>
  );
}
