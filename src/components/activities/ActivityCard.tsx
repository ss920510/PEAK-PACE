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
} from 'lucide-react';
import {
  SPORT_CATEGORIES,
  getActivityCategoryDisplayName,
  type Activity,
  type RsvpStatus,
  type UserProfile,
} from '../../types/models';
import { formatPeakBadge } from '../../data/taiwanPeaks';
import {
  formatDateOnly,
  formatShortActivityDateTime,
  getDeadlineCountdown,
} from '../../lib/dateUtils';
import { CATEGORY_ICON_MAP } from './CategoryFilter';
import { RsvpSelector } from './RsvpSelector';
import { RsvpAvatarGroup } from './RsvpAvatarGroup';

interface ActivityCardProps {
  activity: Activity;
  currentUid: string;
  usersById: Record<string, UserProfile>;
  isSelected?: boolean;
  rsvpBusy?: boolean;
  onSelectRsvp: (activityId: string, status: RsvpStatus) => void;
  onOpenDiscussion: (activity: Activity) => void;
  onOpenComplete: (activity: Activity) => void;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
}

export function ActivityCard({
  activity,
  currentUid,
  usersById,
  isSelected = false,
  rsvpBusy = false,
  onSelectRsvp,
  onOpenDiscussion,
  onOpenComplete,
  onEdit,
  onDelete,
}: ActivityCardProps) {
  const catMeta = SPORT_CATEGORIES[activity.category];
  const CategoryIcon = CATEGORY_ICON_MAP[activity.category];
  const displayCategory = getActivityCategoryDisplayName(
    activity.category,
    activity.customSportName
  );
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

  return (
    <article
      onClick={() => onOpenDiscussion(activity)}
      className={`cursor-pointer rounded-[8px] border bg-[var(--bg-card)] p-3.5 transition sm:p-4 ${
        isSelected
          ? 'border-[var(--accent-track)]'
          : 'border-[var(--border-subtle)] hover:border-[#D4D4D8]'
      }`}
    >
      {/* 頂部：左側分類與山岳標籤；右側「已完賽」深綠印章與編輯操作 */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            style={{
              backgroundColor: catMeta.bgVar,
              color: catMeta.textVar,
            }}
            className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-semibold"
          >
            <CategoryIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>{displayCategory}</span>
          </span>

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
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {activity.completed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenComplete(activity);
              }}
              title="點擊編輯完賽紀錄"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] border border-[#047857]/35 bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857] transition hover:border-[#047857]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} />
              <span>已{completeLabel}</span>
            </button>
          )}

          {isCreator && (
            <>
              <button
                type="button"
                aria-label="編輯項目"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(activity);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] transition hover:bg-[var(--bg-page)] hover:text-[var(--text-primary)]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="刪除項目"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(activity);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] transition hover:bg-red-50 hover:text-[var(--alert-deadline)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 標題 */}
      <h3 className="mt-2 break-words text-[15px] font-bold leading-snug text-[var(--text-primary)] sm:text-base">
        {activity.title}
      </h3>

      {/* 關鍵日期與抽籤截止資訊列 */}
      <div className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2 sm:gap-x-4">
        <div className="tabular-nums flex items-center gap-1.5 text-[var(--text-secondary)]">
          <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
          <span className="shrink-0">活動日期</span>
          <span className="font-semibold text-[var(--text-primary)]">
            {formatShortActivityDateTime(activity.eventDate)}
          </span>
        </div>

        <div className="tabular-nums flex items-center gap-1.5 text-[var(--text-secondary)]">
          <Clock
            className={`h-3.5 w-3.5 shrink-0 ${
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
      </div>

      {/* 地點與地圖 */}
      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
        <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
        <span className="min-w-0 truncate">{activity.location}</span>
        {activity.locationUrl && (
          <a
            href={activity.locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex shrink-0 items-center gap-0.5 font-medium text-[var(--cat-marathon-text)] hover:underline"
          >
            地圖
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {activity.description && (
        <p className="mt-2 whitespace-pre-line break-words text-xs leading-relaxed text-[var(--text-secondary)]">
          {activity.description}
        </p>
      )}

      {/* 完賽／完登紀錄列 */}
      {activity.completed && activity.completionNote && (
        <div className="tabular-nums mt-2.5 flex items-center gap-1.5 rounded-[6px] border border-[#047857]/20 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-semibold text-[#047857]">
          <Award className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span className="break-words">
            {completeLabel}紀錄：{activity.completionNote}
          </span>
        </div>
      )}

      {/* 三態表態按鈕：衝了 / 再看看 / 先 Pass */}
      <div className="mt-3">
        <RsvpSelector
          currentStatus={myStatus}
          disabled={rsvpBusy}
          counts={rsvpCounts}
          onSelect={(status) => onSelectRsvp(activity.id, status)}
        />
      </div>

      {/* 成員小圓形頭貼即時列表 */}
      <div className="mt-2">
        <RsvpAvatarGroup rsvps={activity.rsvps} usersById={usersById} />
      </div>

      {/* 底部精簡動作列：標記完賽／完登 ＋ 討論 */}
      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenComplete(activity);
          }}
          className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-[6px] border px-2.5 text-xs font-semibold transition ${
            activity.completed
              ? 'border-[#047857]/30 bg-[#ECFDF5] text-[#047857] hover:border-[#047857]'
              : 'border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-[#D4D4D8] hover:text-[var(--text-primary)]'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
          <span>
            {activity.completed
              ? `編輯${completeLabel}紀錄`
              : `標記${completeLabel}`}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDiscussion(activity);
          }}
          className={`inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-[6px] border px-2.5 text-xs font-semibold transition ${
            isSelected
              ? 'border-[var(--accent-track)] bg-[var(--accent-track)] text-white'
              : 'border-[var(--border-subtle)] bg-white text-[var(--text-secondary)] hover:border-[#D4D4D8] hover:text-[var(--text-primary)]'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5 shrink-0" />
          <span>討論</span>
        </button>
      </div>
    </article>
  );
}
