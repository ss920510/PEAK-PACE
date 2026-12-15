import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { getDefaultActivitySeeds } from '../data/defaultActivities';
import {
  createDemoActivity,
  deleteDemoActivity,
  getDemoActivities,
  inviteDemoCompletionCompanion,
  markDemoActivityCompleted,
  respondDemoCompletionInvite,
  subscribeDemoStore,
  toggleDemoRsvp,
  updateDemoActivity,
} from '../lib/demoStore';
import { mapFirebaseErrorToZhTW } from '../lib/errorMessages';
import { isActivityRsvpLocked } from '../lib/sportMeta';
import { useAuth } from '../contexts/AuthContext';
import type {
  Activity,
  ActivityFormInput,
  CompletionInviteEntry,
  PeakInfo,
  RsvpEntry,
  RsvpStatus,
  SportCategory,
} from '../types/models';

const VALID_CATEGORIES: SportCategory[] = [
  'hiking',
  'marathon',
  'harco',
  'weight',
  'other',
];

function parseRsvps(raw: unknown): Record<string, RsvpEntry> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, RsvpEntry> = {};
  for (const [uid, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (entry && typeof entry === 'object' && 'status' in entry) {
      const status = (entry as { status?: unknown }).status;
      if (status === 'going' || status === 'maybe' || status === 'not_going') {
        const updatedAtRaw = (entry as { updatedAt?: { toDate?: () => Date } })
          .updatedAt;
        result[uid] = {
          status,
          updatedAt: updatedAtRaw?.toDate?.(),
        };
      }
    }
  }
  return result;
}

function parseCompletionInvites(
  raw: unknown
): Record<string, CompletionInviteEntry> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, CompletionInviteEntry> = {};
  for (const [uid, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (entry && typeof entry === 'object' && 'status' in entry) {
      const obj = entry as {
        status?: unknown;
        invitedBy?: unknown;
        invitedAt?: { toDate?: () => Date };
        respondedAt?: { toDate?: () => Date };
      };
      if (
        obj.status === 'pending' ||
        obj.status === 'accepted' ||
        obj.status === 'declined'
      ) {
        result[uid] = {
          status: obj.status,
          invitedBy: typeof obj.invitedBy === 'string' ? obj.invitedBy : '',
          invitedAt: obj.invitedAt?.toDate?.(),
          respondedAt: obj.respondedAt?.toDate?.(),
        };
      }
    }
  }
  return result;
}

function sanitizePeakInfo(raw: unknown): PeakInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (
    (obj.group === 'baiyue' ||
      obj.group === 'xiaobaiyue' ||
      obj.group === 'custom') &&
    typeof obj.name === 'string' &&
    obj.name.trim()
  ) {
    const clean: PeakInfo = {
      group: obj.group,
      name: obj.name.trim(),
    };
    if (typeof obj.county === 'string' && obj.county.trim()) {
      clean.county = obj.county.trim();
    }
    if (typeof obj.elevation === 'number' && Number.isFinite(obj.elevation)) {
      clean.elevation = obj.elevation;
    }
    if (typeof obj.number === 'number' && Number.isFinite(obj.number)) {
      clean.number = obj.number;
    }
    return clean;
  }
  return null;
}

function isSamePeakInfo(a: PeakInfo | null, b: PeakInfo | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.group === b.group &&
    a.name === b.name &&
    (a.county ?? null) === (b.county ?? null) &&
    (a.elevation ?? null) === (b.elevation ?? null) &&
    (a.number ?? null) === (b.number ?? null)
  );
}

function isSameDate(
  a: Date | null | undefined,
  b: Date | null | undefined
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.getTime() === b.getTime();
}

export function useActivities() {
  const { phase, isDemoMode, profile } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const seedAttemptedRef = useRef(false);

  useEffect(() => {
    if (phase !== 'ready') {
      setActivities([]);
      setLoading(false);
      return;
    }

    if (isDemoMode) {
      setActivities(getDemoActivities());
      setLoading(false);
      setError(null);
      return subscribeDemoStore(() => {
        setActivities(getDemoActivities());
      });
    }

    if (!db) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(collection(db, 'activities'), orderBy('eventDate', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Activity[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const category: SportCategory = VALID_CATEGORIES.includes(d.category)
            ? d.category
            : 'other';
          return {
            id: docSnap.id,
            title: String(d.title || '未命名挑戰'),
            category,
            customSportName:
              typeof d.customSportName === 'string' ? d.customSportName : null,
            peakInfo: sanitizePeakInfo(d.peakInfo),
            eventDate: d.eventDate?.toDate?.() ?? new Date(),
            registrationDeadline: d.registrationDeadline?.toDate?.() ?? null,
            endDate: d.endDate?.toDate?.() ?? null,
            location: String(d.location || ''),
            locationUrl:
              typeof d.locationUrl === 'string' && d.locationUrl.trim()
                ? d.locationUrl.trim()
                : null,
            description: String(d.description || ''),
            createdBy: String(d.createdBy || ''),
            status: d.status === 'cancelled' ? 'cancelled' : 'open',
            completed: Boolean(d.completed),
            completionNote:
              typeof d.completionNote === 'string' && d.completionNote.trim()
                ? d.completionNote.trim()
                : null,
            completedAt: d.completedAt?.toDate?.() ?? null,
            memoryPhotoUrl:
              typeof d.memoryPhotoUrl === 'string' && d.memoryPhotoUrl.trim()
                ? d.memoryPhotoUrl
                : null,
            rsvps: parseRsvps(d.rsvps),
            completionInvites: parseCompletionInvites(d.completionInvites),
            createdAt: d.createdAt?.toDate?.(),
            updatedAt: d.updatedAt?.toDate?.(),
          };
        });
        setActivities(list);
        setLoading(false);
        setError(null);

        // 首次啟用全新 Firestore 資料庫時，自動同步建立預設 6 筆活動（全群僅初始化一次）
        const creatorUid = profile?.uid;
        if (
          snapshot.empty &&
          creatorUid &&
          !seedAttemptedRef.current &&
          db
        ) {
          seedAttemptedRef.current = true;
          const firestore = db;
          void (async () => {
            try {
              const seedFlagRef = doc(firestore, 'channels', '__seed_v1');
              const seedFlagSnap = await getDoc(seedFlagRef);
              if (seedFlagSnap.exists()) return;

              const seeds = getDefaultActivitySeeds();
              for (const item of seeds) {
                const rsvps = item.defaultCreatorRsvp
                  ? {
                      [creatorUid]: {
                        status: item.defaultCreatorRsvp,
                        updatedAt: serverTimestamp(),
                      },
                    }
                  : {};
                await setDoc(doc(firestore, 'activities', item.id), {
                  title: item.title,
                  category: item.category,
                  customSportName: item.customSportName,
                  peakInfo: item.peakInfo,
                  eventDate: Timestamp.fromDate(item.eventDate),
                  endDate: item.endDate
                    ? Timestamp.fromDate(item.endDate)
                    : null,
                  registrationDeadline: item.registrationDeadline
                    ? Timestamp.fromDate(item.registrationDeadline)
                    : null,
                  location: item.location,
                  locationUrl: item.locationUrl,
                  description: item.description,
                  createdBy: creatorUid,
                  status: 'open',
                  completed: item.completed,
                  completionNote: item.completionNote,
                  completedAt: item.completedAt
                    ? Timestamp.fromDate(item.completedAt)
                    : null,
                  rsvps,
                  completionInvites: {},
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                });
              }

              await setDoc(seedFlagRef, {
                name: 'seed-v1',
                updatedAt: serverTimestamp(),
              });
            } catch {
              // 忽略初始化失敗，避免影響正常使用
            }
          })();
        }
      },
      (err) => {
        setError(mapFirebaseErrorToZhTW(err));
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [phase, isDemoMode, profile?.uid]);

  const createActivity = useCallback(
    async (input: ActivityFormInput): Promise<string> => {
      if (!profile) throw new Error('尚未登入，無法新增活動。');

      if (isDemoMode) {
        return createDemoActivity(input);
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        const payload = {
          title: input.title.trim(),
          category: input.category,
          customSportName:
            input.category === 'other'
              ? input.customSportName?.trim() || null
              : null,
          peakInfo:
            input.category === 'hiking'
              ? sanitizePeakInfo(input.peakInfo)
              : null,
          eventDate: Timestamp.fromDate(input.eventDate),
          endDate: input.endDate ? Timestamp.fromDate(input.endDate) : null,
          registrationDeadline: input.registrationDeadline
            ? Timestamp.fromDate(input.registrationDeadline)
            : null,
          location: input.location.trim(),
          locationUrl: input.locationUrl?.trim() || null,
          description: input.description.trim(),
          memoryPhotoUrl: input.memoryPhotoUrl ?? null,
          createdBy: profile.uid,
          status: 'open',
          rsvps: {
            [profile.uid]: {
              status: 'going',
              updatedAt: serverTimestamp(),
            },
          },
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        const docRef = await addDoc(collection(db, 'activities'), payload);
        return docRef.id;
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [profile, isDemoMode]
  );

  const updateActivity = useCallback(
    async (activityId: string, input: ActivityFormInput) => {
      if (!profile) throw new Error('尚未登入，無法編輯挑戰。');

      const cleanInput: ActivityFormInput = {
        title: input.title.trim(),
        category: input.category,
        customSportName:
          input.category === 'other'
            ? input.customSportName?.trim() || null
            : null,
        peakInfo:
          input.category === 'hiking'
            ? sanitizePeakInfo(input.peakInfo)
            : null,
        eventDate: input.eventDate,
        endDate: input.endDate ?? null,
        registrationDeadline: input.registrationDeadline ?? null,
        location: input.location.trim(),
        locationUrl: input.locationUrl?.trim() || null,
        description: input.description.trim(),
        memoryPhotoUrl: input.memoryPhotoUrl ?? null,
      };

      if (isDemoMode) {
        updateDemoActivity(activityId, cleanInput);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      // 僅送出實際變更的欄位（並確保不含任何 undefined 值）
      const existing = activities.find((a) => a.id === activityId) ?? null;
      const patch: Record<string, unknown> = {};

      if (!existing) {
        patch.title = cleanInput.title;
        patch.category = cleanInput.category;
        patch.customSportName = cleanInput.customSportName;
        patch.peakInfo = cleanInput.peakInfo;
        patch.eventDate = Timestamp.fromDate(cleanInput.eventDate);
        patch.endDate = cleanInput.endDate
          ? Timestamp.fromDate(cleanInput.endDate)
          : null;
        patch.registrationDeadline = cleanInput.registrationDeadline
          ? Timestamp.fromDate(cleanInput.registrationDeadline)
          : null;
        patch.location = cleanInput.location;
        patch.locationUrl = cleanInput.locationUrl;
        patch.description = cleanInput.description;
        patch.memoryPhotoUrl = cleanInput.memoryPhotoUrl ?? null;
      } else {
        if (cleanInput.title !== existing.title) {
          patch.title = cleanInput.title;
        }
        if (cleanInput.category !== existing.category) {
          patch.category = cleanInput.category;
        }
        if (
          cleanInput.customSportName !== (existing.customSportName ?? null)
        ) {
          patch.customSportName = cleanInput.customSportName;
        }
        if (
          !isSamePeakInfo(
            cleanInput.peakInfo,
            sanitizePeakInfo(existing.peakInfo)
          )
        ) {
          patch.peakInfo = cleanInput.peakInfo;
        }
        if (!isSameDate(cleanInput.eventDate, existing.eventDate)) {
          patch.eventDate = Timestamp.fromDate(cleanInput.eventDate);
        }
        if (!isSameDate(cleanInput.endDate, existing.endDate)) {
          patch.endDate = cleanInput.endDate
            ? Timestamp.fromDate(cleanInput.endDate)
            : null;
        }
        if (
          !isSameDate(
            cleanInput.registrationDeadline,
            existing.registrationDeadline
          )
        ) {
          patch.registrationDeadline = cleanInput.registrationDeadline
            ? Timestamp.fromDate(cleanInput.registrationDeadline)
            : null;
        }
        if (cleanInput.location !== existing.location) {
          patch.location = cleanInput.location;
        }
        if (cleanInput.locationUrl !== (existing.locationUrl ?? null)) {
          patch.locationUrl = cleanInput.locationUrl;
        }
        if (cleanInput.description !== existing.description) {
          patch.description = cleanInput.description;
        }
        if (
          (cleanInput.memoryPhotoUrl ?? null) !==
          (existing.memoryPhotoUrl ?? null)
        ) {
          patch.memoryPhotoUrl = cleanInput.memoryPhotoUrl ?? null;
        }
      }

      // 若未修改任何欄位，直接結束不送出多餘寫入
      if (Object.keys(patch).length === 0) {
        return;
      }

      patch.updatedAt = serverTimestamp();

      try {
        await updateDoc(doc(db, 'activities', activityId), patch);
      } catch (err) {
        console.error('[updateActivity] Firestore update failed:', {
          activityId,
          changedKeys: Object.keys(patch),
          error: err,
        });
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [profile, isDemoMode, activities]
  );

  const deleteActivity = useCallback(
    async (activityId: string) => {
      if (isDemoMode) {
        deleteDemoActivity(activityId);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await deleteDoc(doc(db, 'activities', activityId));
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [isDemoMode]
  );

  const setRsvp = useCallback(
    async (activityId: string, status: RsvpStatus) => {
      if (!profile) throw new Error('尚未登入，無法更新狀態。');

      const target = activities.find((a) => a.id === activityId);
      if (target && isActivityRsvpLocked(target)) {
        throw new Error('此活動已完成或已取消，無法變更參與意願。');
      }

      if (isDemoMode) {
        toggleDemoRsvp(activityId, status);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await updateDoc(doc(db, 'activities', activityId), {
          [`rsvps.${profile.uid}`]: {
            status,
            updatedAt: serverTimestamp(),
          },
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [profile, isDemoMode, activities]
  );

  const setCompletion = useCallback(
    async (
      activityId: string,
      completed: boolean,
      completionNote: string | null
    ) => {
      if (!profile) throw new Error('尚未登入，無法更新完賽狀態。');
      const cleanNote = completionNote?.trim()
        ? completionNote.trim().slice(0, 80)
        : null;

      if (isDemoMode) {
        markDemoActivityCompleted(activityId, completed, cleanNote);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await updateDoc(doc(db, 'activities', activityId), {
          completed,
          completionNote: completed ? cleanNote : null,
          completedAt: completed ? serverTimestamp() : null,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [profile, isDemoMode]
  );

  const inviteCompletionCompanion = useCallback(
    async (activityId: string, targetUid: string) => {
      if (!profile) throw new Error('尚未登入，無法邀請朋友。');

      if (isDemoMode) {
        inviteDemoCompletionCompanion(activityId, targetUid, profile.uid);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await updateDoc(doc(db, 'activities', activityId), {
          [`completionInvites.${targetUid}`]: {
            status: 'pending',
            invitedBy: profile.uid,
            invitedAt: serverTimestamp(),
          },
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [profile, isDemoMode]
  );

  const respondCompletionInvite = useCallback(
    async (activityId: string, accept: boolean) => {
      if (!profile) throw new Error('尚未登入，無法回覆邀請。');

      if (isDemoMode) {
        respondDemoCompletionInvite(activityId, profile.uid, accept);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        const payload: Record<string, unknown> = {
          [`completionInvites.${profile.uid}.status`]: accept
            ? 'accepted'
            : 'declined',
          [`completionInvites.${profile.uid}.respondedAt`]: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (accept) {
          payload[`rsvps.${profile.uid}`] = {
            status: 'going',
            updatedAt: serverTimestamp(),
          };
        }
        await updateDoc(doc(db, 'activities', activityId), payload);
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [profile, isDemoMode]
  );

  return {
    activities,
    loading,
    error,
    createActivity,
    updateActivity,
    deleteActivity,
    setRsvp,
    setCompletion,
    inviteCompletionCompanion,
    respondCompletionInvite,
  };
}
