import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  getDemoChannelAvatar,
  getDemoChannelName,
  getDemoMessages,
  sendDemoMessage,
  setDemoChannelAvatar,
  setDemoChannelName,
  subscribeDemoStore,
} from '../lib/demoStore';
import { mapFirebaseErrorToZhTW } from '../lib/errorMessages';
import { useAuth } from '../contexts/AuthContext';
import type { AvatarType, ChatMessage } from '../types/models';

const PAGE_SIZE = 50;

export interface SendMessagePayload {
  text: string;
  imageUrl?: string | null;
  replyToId?: string | null;
  replyToSenderName?: string | null;
  replyToText?: string | null;
}

export interface ChannelMeta {
  name: string | null;
  avatarType: AvatarType;
  avatarValue: string;
}

const DEFAULT_CHANNEL_AVATAR: { avatarType: AvatarType; avatarValue: string } =
  {
    avatarType: 'preset',
    avatarValue: 'preset-trail',
  };

export function useChannelMeta(channelId: string): ChannelMeta {
  const { phase, isDemoMode } = useAuth();
  const [meta, setMeta] = useState<ChannelMeta>({
    name: null,
    ...DEFAULT_CHANNEL_AVATAR,
  });

  useEffect(() => {
    if (phase !== 'ready' || !channelId) {
      setMeta({ name: null, ...DEFAULT_CHANNEL_AVATAR });
      return;
    }

    if (isDemoMode) {
      const update = () => {
        const avatar = getDemoChannelAvatar(channelId);
        setMeta({
          name: getDemoChannelName(channelId),
          avatarType: avatar.avatarType,
          avatarValue: avatar.avatarValue,
        });
      };
      update();
      return subscribeDemoStore(update);
    }

    if (!db) return;

    const unsubscribe = onSnapshot(
      doc(db, 'channels', channelId),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const name =
            typeof data.name === 'string' && data.name.trim()
              ? data.name.trim()
              : null;
          const avatarType: AvatarType =
            data.avatarType === 'upload' ? 'upload' : 'preset';
          const avatarValue =
            typeof data.avatarValue === 'string' && data.avatarValue.trim()
              ? data.avatarValue
              : DEFAULT_CHANNEL_AVATAR.avatarValue;
          setMeta({ name, avatarType, avatarValue });
        } else {
          setMeta({ name: null, ...DEFAULT_CHANNEL_AVATAR });
        }
      },
      () => {
        // 讀取失敗時退回預設設定
      }
    );

    return () => unsubscribe();
  }, [phase, isDemoMode, channelId]);

  return meta;
}

export function useChatMessages(channelId: string) {
  const { phase, isDemoMode, profile } = useAuth();
  const channelMeta = useChannelMeta(channelId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageLimit, setMessageLimit] = useState(PAGE_SIZE);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMessageLimit(PAGE_SIZE);
  }, [channelId]);

  // 監聽頻道訊息
  useEffect(() => {
    if (phase !== 'ready' || !channelId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    if (isDemoMode) {
      const update = () => {
        const list = getDemoMessages(channelId);
        setMessages(list);
        setHasMore(false);
        setLoading(false);
        setError(null);
      };
      update();
      return subscribeDemoStore(update);
    }

    if (!db) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'messages'),
      where('channelId', '==', channelId),
      orderBy('createdAt', 'desc'),
      limit(messageLimit)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: ChatMessage[] = snapshot.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              channelId: String(d.channelId || channelId),
              senderId: String(d.senderId || ''),
              senderNameSnapshot: String(d.senderNameSnapshot || '群組成員'),
              text: String(d.text || ''),
              imageUrl:
                typeof d.imageUrl === 'string' && d.imageUrl.trim()
                  ? d.imageUrl
                  : null,
              type: (d.type === 'system' ? 'system' : 'text') as
                | 'text'
                | 'system',
              replyToId: typeof d.replyToId === 'string' ? d.replyToId : null,
              replyToSenderName:
                typeof d.replyToSenderName === 'string'
                  ? d.replyToSenderName
                  : null,
              replyToText:
                typeof d.replyToText === 'string' ? d.replyToText : null,
              createdAt: d.createdAt?.toDate?.() ?? new Date(),
            };
          })
          .reverse();

        setMessages(list);
        setHasMore(snapshot.docs.length >= messageLimit);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(mapFirebaseErrorToZhTW(err));
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [phase, isDemoMode, channelId, messageLimit]);

  const sendMessage = useCallback(
    async (payload: SendMessagePayload) => {
      const text = payload.text.trim();
      const imageUrl = payload.imageUrl ?? null;

      if (!text && !imageUrl) return;
      if (text.length > 500) {
        throw new Error('單則訊息最多 500 個字元。');
      }
      if (!profile) {
        throw new Error('尚未登入，無法傳送訊息。');
      }

      if (isDemoMode) {
        sendDemoMessage(channelId, {
          text,
          imageUrl,
          replyToId: payload.replyToId ?? null,
          replyToSenderName: payload.replyToSenderName ?? null,
          replyToText: payload.replyToText ?? null,
        });
        return;
      }

      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await addDoc(collection(db, 'messages'), {
          channelId,
          senderId: profile.uid,
          senderNameSnapshot: profile.displayName.slice(0, 24),
          text,
          imageUrl,
          type: 'text',
          replyToId: payload.replyToId ?? null,
          replyToSenderName: payload.replyToSenderName
            ? payload.replyToSenderName.slice(0, 24)
            : null,
          replyToText: payload.replyToText
            ? payload.replyToText.slice(0, 120)
            : null,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [channelId, profile, isDemoMode]
  );

  const renameChannel = useCallback(
    async (newName: string) => {
      const clean = newName.trim();
      if (!clean || clean.length > 30) {
        throw new Error('聊天室名稱須為 1～30 個字元。');
      }
      if (!profile) throw new Error('尚未登入，無法修改聊天室名稱。');

      if (isDemoMode) {
        setDemoChannelName(channelId, clean);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await setDoc(
          doc(db, 'channels', channelId),
          {
            name: clean,
            updatedBy: profile.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [channelId, profile, isDemoMode]
  );

  const updateChannelAvatar = useCallback(
    async (avatarType: AvatarType, avatarValue: string) => {
      if (!profile) throw new Error('尚未登入，無法修改群組頭貼。');

      if (isDemoMode) {
        setDemoChannelAvatar(channelId, avatarType, avatarValue);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await setDoc(
          doc(db, 'channels', channelId),
          {
            avatarType,
            avatarValue,
            updatedBy: profile.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [channelId, profile, isDemoMode]
  );

  const loadMore = useCallback(() => {
    setMessageLimit((prev) => prev + PAGE_SIZE);
  }, []);

  return {
    messages,
    customChannelName: channelMeta.name,
    channelAvatar: {
      avatarType: channelMeta.avatarType,
      avatarValue: channelMeta.avatarValue,
    },
    loading,
    error,
    hasMore,
    loadMore,
    sendMessage,
    renameChannel,
    updateChannelAvatar,
  };
}
