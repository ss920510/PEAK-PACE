import {
  Activity as ActivityIcon,
  Dumbbell,
  Flag,
  Flame,
  Footprints,
  Mountain,
  type LucideIcon,
} from 'lucide-react';
import {
  SPORT_CATEGORIES,
  getActivityCategoryDisplayName,
  type Activity,
  type SportCategory,
} from '../types/models';
import { getDeadlineCountdown, isPastActivity } from './dateUtils';

export interface SportVisualMeta {
  key: SportCategory | 'harco_workout' | 'swimming';
  label: string;
  accentColor: string;
  textColor: string;
  bgColor: string;
  icon: LucideIcon;
}

const HARCO_KEYWORD_RE = /\bharco\b/i;

export function isHarcoActivity(
  category: SportCategory,
  customSportName?: string | null
): boolean {
  if (category !== 'other') return false;
  return Boolean(
    customSportName && HARCO_KEYWORD_RE.test(customSportName.trim())
  );
}

export type UnifiedCategoryFilterKey =
  | 'all'
  | SportCategory
  | 'harco_workout';

export function matchesSportFilter(
  activity: Pick<Activity, 'category' | 'customSportName'>,
  filterKey: UnifiedCategoryFilterKey
): boolean {
  if (filterKey === 'all') return true;
  if (filterKey === 'harco_workout') {
    return isHarcoActivity(activity.category, activity.customSportName);
  }
  if (filterKey === 'other') {
    return (
      activity.category === 'other' &&
      !isHarcoActivity(activity.category, activity.customSportName)
    );
  }
  return activity.category === filterKey;
}

export function getSportVisualMeta(
  category: SportCategory,
  customSportName?: string | null,
  _title?: string
): SportVisualMeta {
  if (isHarcoActivity(category, customSportName)) {
    return {
      key: 'harco_workout',
      label: customSportName?.trim() || 'HARCO',
      accentColor: 'var(--cat-harco-color)',
      textColor: 'var(--cat-harco-text)',
      bgColor: 'var(--cat-harco-bg)',
      icon: ActivityIcon,
    };
  }

  const label = getActivityCategoryDisplayName(category, customSportName);

  switch (category) {
    case 'hiking':
      return {
        key: 'hiking',
        label: '登山',
        accentColor: 'var(--cat-hiking-color)',
        textColor: 'var(--cat-hiking-text)',
        bgColor: 'var(--cat-hiking-bg)',
        icon: Mountain,
      };
    case 'marathon':
      return {
        key: 'marathon',
        label: SPORT_CATEGORIES.marathon.label,
        accentColor: 'var(--cat-marathon-color)',
        textColor: 'var(--cat-marathon-text)',
        bgColor: 'var(--cat-marathon-bg)',
        icon: Footprints,
      };
    case 'harco':
      return {
        key: 'harco',
        label: 'HYROX',
        accentColor: 'var(--cat-hybrid-color)',
        textColor: 'var(--cat-hybrid-text)',
        bgColor: 'var(--cat-hybrid-bg)',
        icon: Flame,
      };
    case 'weight':
      return {
        key: 'weight',
        label: SPORT_CATEGORIES.weight.label,
        accentColor: 'var(--cat-weight-color)',
        textColor: 'var(--cat-weight-text)',
        bgColor: 'var(--cat-weight-bg)',
        icon: Dumbbell,
      };
    default:
      return {
        key: 'other',
        label,
        accentColor: 'var(--cat-neutral-color)',
        textColor: 'var(--cat-neutral-text)',
        bgColor: 'var(--cat-neutral-bg)',
        icon: Flag,
      };
  }
}

export interface ActivityLifecycleStatus {
  kind: 'cancelled' | 'completed' | 'registering' | 'tentative' | 'confirmed' | 'past';
  label: string;
  tone: 'danger' | 'success' | 'warning' | 'neutral';
}

/**
 * 明確區分「活動進度／報名截止狀態」與「個人參與意願（衝了／再看看／先 Pass）」
 */
export function getActivityLifecycleStatus(
  activity: Activity
): ActivityLifecycleStatus {
  if (activity.status === 'cancelled') {
    return { kind: 'cancelled', label: '已取消', tone: 'danger' };
  }
  if (activity.completed) {
    return {
      kind: 'completed',
      label: activity.category === 'hiking' ? '已完登' : '已完賽',
      tone: 'success',
    };
  }
  if (isPastActivity(activity.eventDate)) {
    return { kind: 'past', label: '已結束', tone: 'neutral' };
  }
  if (activity.registrationDeadline) {
    const dl = getDeadlineCountdown(activity.registrationDeadline);
    if (!dl.isExpired) {
      return {
        kind: 'registering',
        label: '報名中',
        tone: dl.isUrgent ? 'danger' : 'warning',
      };
    }
  }
  if (/暫定|微調|待官方/i.test(activity.description)) {
    return { kind: 'tentative', label: '暫定', tone: 'neutral' };
  }
  return { kind: 'confirmed', label: '已確認', tone: 'neutral' };
}

export function isBaiyueActivity(activity: Activity): boolean {
  return activity.category === 'hiking' && activity.peakInfo?.group === 'baiyue';
}

/**
 * 已完成或已取消的活動禁止變更參與意願（保留歷史 RSVP 與完賽紀錄）
 */
export function isActivityRsvpLocked(
  activity: Pick<Activity, 'completed' | 'status'>
): boolean {
  return Boolean(activity.completed) || activity.status === 'cancelled';
}
