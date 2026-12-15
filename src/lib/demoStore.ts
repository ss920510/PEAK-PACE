import {
  LOBBY_CHANNEL_ID,
  type Activity,
  type ActivityFormInput,
  type AvatarType,
  type ChatMessage,
  type RsvpStatus,
  type UserProfile,
} from '../types/models';

type Listener = () => void;

const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeDemoStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

let demoUsers: Record<string, UserProfile> = {
  'demo-me': {
    uid: 'demo-me',
    displayName: '阿哲',
    avatarType: 'preset',
    avatarValue: 'preset-hiker',
    favSports: ['hiking', 'harco'],
    completedBaiyue: {},
    completedMajors: {},
  },
};

let demoActivities: Activity[] = [
  {
    id: 'act-2026-mianyue',
    title: '阿里山眠月線',
    category: 'hiking',
    customSportName: null,
    peakInfo: {
      group: 'custom',
      name: '阿里山眠月線',
      county: '嘉義縣阿里山鄉',
    },
    eventDate: new Date(2026, 11, 9, 7, 0),
    endDate: new Date(2026, 11, 10, 17, 0),
    registrationDeadline: null,
    location: '嘉義縣阿里山鄉 沼平車站',
    locationUrl: null,
    description: '12/9–12/10 兩天一夜眠月線完登',
    createdBy: 'demo-me',
    status: 'open',
    completed: true,
    completionNote: '12/9–12/10 兩天一夜完登',
    completedAt: new Date(2026, 11, 10, 17, 0),
    rsvps: {
      'demo-me': { status: 'going', updatedAt: new Date(2026, 11, 10, 17, 0) },
    },
    completionInvites: {},
    createdAt: new Date(2026, 11, 1),
    updatedAt: new Date(2026, 11, 10, 17, 0),
  },
  {
    id: 'act-2027-yuanzui',
    title: '大年初一 鳶嘴山',
    category: 'hiking',
    customSportName: null,
    peakInfo: {
      group: 'custom',
      name: '鳶嘴山',
      county: '臺中市和平區',
    },
    eventDate: new Date(2027, 1, 6, 7, 0),
    endDate: null,
    registrationDeadline: null,
    location: '台中和平區 鳶嘴山登山口',
    locationUrl: null,
    description: '2027 農曆正月初一走春開爬',
    createdBy: 'demo-me',
    status: 'open',
    completed: false,
    rsvps: {
      'demo-me': { status: 'going', updatedAt: new Date(now - 3600 * 1000) },
    },
    createdAt: new Date(now - 5 * day),
    updatedAt: new Date(now - 1200 * 1000),
  },
  {
    id: 'act-2027-hyrox-kh',
    title: 'HYROX 高雄展覽館',
    category: 'harco',
    customSportName: null,
    peakInfo: null,
    eventDate: new Date(2027, 5, 12, 8, 0),
    endDate: new Date(2027, 5, 13, 18, 0),
    registrationDeadline: null,
    location: '高雄展覽館',
    locationUrl: null,
    description: '6/12–6/13 兩日賽程',
    createdBy: 'demo-me',
    status: 'open',
    completed: false,
    rsvps: {
      'demo-me': { status: 'going', updatedAt: new Date(now - 3000 * 1000) },
    },
    createdAt: new Date(now - 4 * day),
    updatedAt: new Date(now - 2000 * 1000),
  },
  {
    id: 'act-2027-sunmoonlake',
    title: '泳渡日月潭',
    category: 'other',
    customSportName: null,
    peakInfo: null,
    eventDate: new Date(2027, 8, 20, 7, 30),
    endDate: null,
    registrationDeadline: null,
    location: '南投魚池鄉 日月潭',
    locationUrl: null,
    description: '日期依 2027 主辦單位最終公告微調',
    createdBy: 'demo-me',
    status: 'open',
    completed: false,
    rsvps: {
      'demo-me': { status: 'maybe', updatedAt: new Date(now - 2500 * 1000) },
    },
    createdAt: new Date(now - 3 * day),
    updatedAt: new Date(now - 2500 * 1000),
  },
  {
    id: 'act-2027-taichung-mara',
    title: '麗晨臺中國際馬拉松',
    category: 'marathon',
    customSportName: null,
    peakInfo: null,
    eventDate: new Date(2027, 11, 5, 6, 0),
    endDate: null,
    registrationDeadline: null,
    location: '台中中央球場',
    locationUrl: null,
    description: '日期暫定（參考往年 12 月初），待官方公告後更新',
    createdBy: 'demo-me',
    status: 'open',
    completed: false,
    rsvps: {},
    createdAt: new Date(now - 2 * day),
    updatedAt: new Date(now - 2200 * 1000),
  },
  {
    id: 'act-2028-tokyo-mara',
    title: '東京馬拉松 2028',
    category: 'marathon',
    customSportName: null,
    peakInfo: null,
    eventDate: new Date(2028, 2, 5, 9, 10),
    endDate: null,
    registrationDeadline: new Date(2027, 7, 31, 23, 59),
    location: '日本東京',
    locationUrl: null,
    description: '預計 2027 年 8 月開放一般抽籤，別忘記抽！',
    createdBy: 'demo-me',
    status: 'open',
    completed: false,
    rsvps: {
      'demo-me': { status: 'going', updatedAt: new Date(now - 1900 * 1000) },
    },
    createdAt: new Date(now - day),
    updatedAt: new Date(now - 1500 * 1000),
  },
];

let demoChannelNames: Record<string, string> = {};

let demoChannelAvatars: Record<
  string,
  { avatarType: AvatarType; avatarValue: string }
> = {
  [LOBBY_CHANNEL_ID]: {
    avatarType: 'preset',
    avatarValue: 'preset-trail',
  },
};

let demoMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    channelId: LOBBY_CHANNEL_ID,
    senderId: 'demo-me',
    senderNameSnapshot: '阿哲',
    text: '2027–2028 行程都排進日曆了，大年初一先衝鳶嘴山走春！',
    type: 'text',
    createdAt: new Date(now - 2 * 3600 * 1000),
  },
];

export function getDemoCurrentUser(): UserProfile {
  return demoUsers['demo-me'];
}

export function getDemoUsersMap(): Record<string, UserProfile> {
  return { ...demoUsers };
}

export function updateDemoCurrentUser(
  patch: Pick<UserProfile, 'displayName' | 'avatarType' | 'avatarValue'>
) {
  demoUsers = {
    ...demoUsers,
    'demo-me': {
      ...demoUsers['demo-me'],
      ...patch,
      updatedAt: new Date(),
    },
  };
  emit();
}

export function updateDemoCompletedBaiyue(
  nextMap: Record<string, { date?: string | null }>
) {
  demoUsers = {
    ...demoUsers,
    'demo-me': {
      ...demoUsers['demo-me'],
      completedBaiyue: { ...nextMap },
      updatedAt: new Date(),
    },
  };
  emit();
}

export function updateDemoCompletedMajors(
  nextMap: Record<string, { year?: string | null; time?: string | null }>
) {
  demoUsers = {
    ...demoUsers,
    'demo-me': {
      ...demoUsers['demo-me'],
      completedMajors: { ...nextMap },
      updatedAt: new Date(),
    },
  };
  emit();
}

export function addDemoMember(displayName: string, avatarValue: string): string {
  const uid = `member_${Date.now()}`;
  demoUsers = {
    ...demoUsers,
    [uid]: {
      uid,
      displayName: displayName.trim().slice(0, 24),
      avatarType: 'preset',
      avatarValue,
      favSports: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };
  emit();
  return uid;
}

export function renameDemoMember(uid: string, displayName: string) {
  const existing = demoUsers[uid];
  if (!existing) return;
  demoUsers = {
    ...demoUsers,
    [uid]: {
      ...existing,
      displayName: displayName.trim().slice(0, 24),
      updatedAt: new Date(),
    },
  };
  emit();
}

export function removeDemoMember(uid: string) {
  if (uid === 'demo-me') return;
  const next = { ...demoUsers };
  delete next[uid];
  demoUsers = next;
  emit();
}

export function getDemoActivities(): Activity[] {
  return [...demoActivities].sort(
    (a, b) => a.eventDate.getTime() - b.eventDate.getTime()
  );
}

export function createDemoActivity(input: ActivityFormInput): string {
  const id = `act-${Date.now()}`;
  const created: Activity = {
    id,
    ...input,
    createdBy: 'demo-me',
    status: 'open',
    completed: false,
    rsvps: {
      'demo-me': { status: 'going', updatedAt: new Date() },
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  demoActivities = [...demoActivities, created];
  emit();
  return id;
}

export function updateDemoActivity(activityId: string, input: ActivityFormInput) {
  demoActivities = demoActivities.map((a) =>
    a.id === activityId ? { ...a, ...input, updatedAt: new Date() } : a
  );
  emit();
}

export function deleteDemoActivity(activityId: string) {
  demoActivities = demoActivities.filter((a) => a.id !== activityId);
  emit();
}

export function toggleDemoRsvp(activityId: string, status: RsvpStatus) {
  demoActivities = demoActivities.map((a) => {
    if (a.id !== activityId) return a;
    if (a.completed || a.status === 'cancelled') return a;
    return {
      ...a,
      rsvps: {
        ...a.rsvps,
        'demo-me': { status, updatedAt: new Date() },
      },
      updatedAt: new Date(),
    };
  });
  emit();
}

export function markDemoActivityCompleted(
  activityId: string,
  completed: boolean,
  completionNote: string | null
) {
  demoActivities = demoActivities.map((a) => {
    if (a.id !== activityId) return a;
    return {
      ...a,
      completed,
      completionNote: completed ? completionNote : null,
      completedAt: completed ? new Date() : null,
      updatedAt: new Date(),
    };
  });
  emit();
}

export function inviteDemoCompletionCompanion(
  activityId: string,
  targetUid: string,
  invitedBy: string
) {
  demoActivities = demoActivities.map((a) => {
    if (a.id !== activityId) return a;
    return {
      ...a,
      completionInvites: {
        ...(a.completionInvites ?? {}),
        [targetUid]: {
          status: 'pending',
          invitedBy,
          invitedAt: new Date(),
        },
      },
      updatedAt: new Date(),
    };
  });
  emit();
}

export function respondDemoCompletionInvite(
  activityId: string,
  uid: string,
  accept: boolean
) {
  demoActivities = demoActivities.map((a) => {
    if (a.id !== activityId) return a;
    const prevInvite = a.completionInvites?.[uid];
    const nextInvites = {
      ...(a.completionInvites ?? {}),
      [uid]: {
        status: accept ? ('accepted' as const) : ('declined' as const),
        invitedBy: prevInvite?.invitedBy || a.createdBy,
        invitedAt: prevInvite?.invitedAt,
        respondedAt: new Date(),
      },
    };
    const nextRsvps = accept
      ? {
          ...a.rsvps,
          [uid]: { status: 'going' as const, updatedAt: new Date() },
        }
      : a.rsvps;

    return {
      ...a,
      completionInvites: nextInvites,
      rsvps: nextRsvps,
      updatedAt: new Date(),
    };
  });
  emit();
}

export function getDemoChannelName(channelId: string): string | null {
  return demoChannelNames[channelId] ?? null;
}

export function setDemoChannelName(channelId: string, name: string) {
  const clean = name.trim().slice(0, 30);
  if (!clean) return;
  demoChannelNames = {
    ...demoChannelNames,
    [channelId]: clean,
  };
  emit();
}

export function getDemoChannelAvatar(channelId: string): {
  avatarType: AvatarType;
  avatarValue: string;
} {
  return (
    demoChannelAvatars[channelId] ?? {
      avatarType: 'preset',
      avatarValue: 'preset-trail',
    }
  );
}

export function setDemoChannelAvatar(
  channelId: string,
  avatarType: AvatarType,
  avatarValue: string
) {
  demoChannelAvatars = {
    ...demoChannelAvatars,
    [channelId]: { avatarType, avatarValue },
  };
  emit();
}

export function getDemoMessages(channelId: string): ChatMessage[] {
  return demoMessages
    .filter((m) => m.channelId === channelId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

export function sendDemoMessage(
  channelId: string,
  payload: {
    text: string;
    imageUrl?: string | null;
    replyToId?: string | null;
    replyToSenderName?: string | null;
    replyToText?: string | null;
  }
) {
  const me = demoUsers['demo-me'];
  const next: ChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    channelId,
    senderId: me.uid,
    senderNameSnapshot: me.displayName,
    text: payload.text.trim(),
    imageUrl: payload.imageUrl ?? null,
    type: 'text',
    replyToId: payload.replyToId ?? null,
    replyToSenderName: payload.replyToSenderName ?? null,
    replyToText: payload.replyToText ?? null,
    createdAt: new Date(),
  };
  demoMessages = [...demoMessages, next];
  emit();
}

export function clearDemoChannelMessages(channelId: string): void {
  demoMessages = demoMessages.filter((m) => m.channelId !== channelId);
  if (demoChannelNames[channelId]) {
    const nextNames = { ...demoChannelNames };
    delete nextNames[channelId];
    demoChannelNames = nextNames;
  }
  emit();
}

export interface DemoChannelSummary {
  channelId: string;
  lastMessageText: string;
  lastMessageSenderName: string;
  lastMessageSenderId: string;
  lastMessageAt: Date;
  messageCount: number;
}

export function getDemoChannelSummaries(): Record<string, DemoChannelSummary> {
  const result: Record<string, DemoChannelSummary> = {};
  for (const msg of demoMessages) {
    const textPreview = msg.text.trim()
      ? msg.text.trim()
      : msg.imageUrl
        ? '[照片]'
        : '';
    const existing = result[msg.channelId];
    if (!existing) {
      result[msg.channelId] = {
        channelId: msg.channelId,
        lastMessageText: textPreview,
        lastMessageSenderName: msg.senderNameSnapshot,
        lastMessageSenderId: msg.senderId,
        lastMessageAt: msg.createdAt,
        messageCount: 1,
      };
    } else {
      existing.messageCount += 1;
      if (msg.createdAt.getTime() >= existing.lastMessageAt.getTime()) {
        existing.lastMessageText = textPreview;
        existing.lastMessageSenderName = msg.senderNameSnapshot;
        existing.lastMessageSenderId = msg.senderId;
        existing.lastMessageAt = msg.createdAt;
      }
    }
  }
  return result;
}
