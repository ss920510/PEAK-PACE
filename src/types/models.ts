export type SportCategory = 'hiking' | 'marathon' | 'harco' | 'weight' | 'other';

export type RsvpStatus = 'going' | 'maybe' | 'not_going';

export type PeakGroup = 'baiyue' | 'xiaobaiyue' | 'custom';

export interface PeakInfo {
  group: PeakGroup;
  name: string;
  county?: string;
  elevation?: number;
  number?: number;
}

export type AvatarType = 'preset' | 'upload';

export interface AvatarPreset {
  id: string;
  label: string;
  iconName:
    | 'mountain'
    | 'footprints'
    | 'flame'
    | 'dumbbell'
    | 'trees'
    | 'bike'
    | 'waves'
    | 'zap'
    | 'target'
    | 'tent'
    | 'compass'
    | 'award';
  bgColor: string;
}

export interface CompletedBaiyueEntry {
  date?: string | null;
}

export interface CompletedMajorEntry {
  year?: string | null;
  time?: string | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  avatarType: 'preset' | 'upload';
  avatarValue: string;
  favSports?: SportCategory[];
  completedBaiyue?: Record<string, CompletedBaiyueEntry>;
  completedMajors?: Record<string, CompletedMajorEntry>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RsvpEntry {
  status: RsvpStatus;
  updatedAt?: Date;
}

export type CompletionInviteStatus = 'pending' | 'accepted' | 'declined';

export interface CompletionInviteEntry {
  status: CompletionInviteStatus;
  invitedBy: string;
  invitedAt?: Date;
  respondedAt?: Date;
}

export interface Activity {
  id: string;
  title: string;
  category: SportCategory;
  customSportName?: string | null;
  peakInfo?: PeakInfo | null;
  eventDate: Date;
  registrationDeadline?: Date | null;
  endDate?: Date | null;
  location: string;
  locationUrl?: string | null;
  description: string;
  createdBy: string;
  status: 'open' | 'cancelled';
  completed?: boolean;
  completionNote?: string | null;
  completedAt?: Date | null;
  memoryPhotoUrl?: string | null;
  rsvps: Record<string, RsvpEntry>;
  completionInvites?: Record<string, CompletionInviteEntry>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ActivityFormInput {
  title: string;
  category: SportCategory;
  customSportName: string | null;
  peakInfo: PeakInfo | null;
  eventDate: Date;
  endDate: Date | null;
  registrationDeadline: Date | null;
  location: string;
  locationUrl: string | null;
  description: string;
  memoryPhotoUrl?: string | null;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderNameSnapshot: string;
  text: string;
  imageUrl?: string | null;
  type: 'text' | 'system';
  replyToId?: string | null;
  replyToSenderName?: string | null;
  replyToText?: string | null;
  createdAt: Date;
}

export const SPORT_CATEGORIES: Record<
  SportCategory,
  {
    label: string;
    bgVar: string;
    textVar: string;
  }
> = {
  marathon: {
    label: '馬拉松',
    bgVar: 'var(--cat-marathon-bg)',
    textVar: 'var(--cat-marathon-text)',
  },
  hiking: {
    label: '百岳／爬山',
    bgVar: 'var(--cat-hiking-bg)',
    textVar: 'var(--cat-hiking-text)',
  },
  harco: {
    label: 'HYROX',
    bgVar: 'var(--cat-hybrid-bg)',
    textVar: 'var(--cat-hybrid-text)',
  },
  weight: {
    label: '重訓',
    bgVar: 'var(--cat-neutral-bg)',
    textVar: 'var(--cat-neutral-text)',
  },
  other: {
    label: '其他',
    bgVar: 'var(--cat-neutral-bg)',
    textVar: 'var(--cat-neutral-text)',
  },
};

export const RSVP_META: Record<
  RsvpStatus,
  {
    label: string;
    shortLabel: string;
    activeClass: string;
    idleClass: string;
  }
> = {
  going: {
    label: '衝了',
    shortLabel: '衝了',
    activeClass:
      'bg-[var(--accent-track)] text-white border-[var(--accent-track)]',
    idleClass:
      'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[#D4D4D8] hover:bg-[#FAFAFA]',
  },
  maybe: {
    label: '再看看',
    shortLabel: '再看看',
    activeClass:
      'bg-[var(--text-primary)] text-white border-[var(--text-primary)]',
    idleClass:
      'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[#D4D4D8] hover:bg-[#FAFAFA]',
  },
  not_going: {
    label: '先 Pass',
    shortLabel: '先 Pass',
    activeClass: 'bg-[#E5E7EB] text-[var(--text-primary)] border-[#D4D4D8]',
    idleClass:
      'bg-white text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[#D4D4D8] hover:bg-[#FAFAFA]',
  },
};

export const LOBBY_CHANNEL_ID = 'lobby';

export function getActivityChannelId(activityId: string): string {
  return `activity_${activityId}`;
}

export function getActivityCategoryDisplayName(
  category: SportCategory,
  customSportName?: string | null
): string {
  if (category === 'other' && customSportName && customSportName.trim()) {
    return customSportName.trim();
  }
  return SPORT_CATEGORIES[category].label;
}
