import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
} from '../lib/firebase';
import { sha256Hex } from '../lib/crypto';
import { mapFirebaseErrorToZhTW } from '../lib/errorMessages';
import {
  getDemoCurrentUser,
  subscribeDemoStore,
  updateDemoCompletedBaiyue,
  updateDemoCompletedMajors,
  updateDemoCurrentUser,
} from '../lib/demoStore';
import type {
  CompletedBaiyueEntry,
  CompletedMajorEntry,
  UserProfile,
} from '../types/models';

export type AuthPhase =
  | 'unconfigured'
  | 'loading'
  | 'signed_out'
  | 'needs_passcode'
  | 'ready';

interface AuthContextValue {
  phase: AuthPhase;
  isDemoMode: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  authError: string | null;
  clearError: () => void;
  signInWithGoogle: () => Promise<void>;
  verifyPasscode: (passcode: string) => Promise<void>;
  updateProfile: (
    patch: Pick<UserProfile, 'displayName' | 'avatarType' | 'avatarValue'>
  ) => Promise<void>;
  updateCompletedBaiyue: (
    nextMap: Record<string, CompletedBaiyueEntry>
  ) => Promise<void>;
  updateCompletedMajors: (
    nextMap: Record<string, CompletedMajorEntry>
  ) => Promise<void>;
  signOut: () => Promise<void>;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function parseCompletedBaiyue(
  raw: unknown
): Record<string, CompletedBaiyueEntry> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, CompletedBaiyueEntry> = {};
  for (const [peakId, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (entry && typeof entry === 'object') {
      const dateVal = (entry as { date?: unknown }).date;
      result[peakId] = {
        date: typeof dateVal === 'string' && dateVal.trim() ? dateVal.trim() : null,
      };
    } else if (entry === true) {
      result[peakId] = { date: null };
    }
  }
  return result;
}

function parseCompletedMajors(
  raw: unknown
): Record<string, CompletedMajorEntry> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, CompletedMajorEntry> = {};
  for (const [majorId, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (entry && typeof entry === 'object') {
      const yearVal = (entry as { year?: unknown }).year;
      const timeVal = (entry as { time?: unknown }).time;
      result[majorId] = {
        year:
          typeof yearVal === 'string' && yearVal.trim() ? yearVal.trim() : null,
        time:
          typeof timeVal === 'string' && timeVal.trim() ? timeVal.trim() : null,
      };
    } else if (entry === true) {
      result[majorId] = { year: null, time: null };
    }
  }
  return result;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [phase, setPhase] = useState<AuthPhase>(
    isFirebaseConfigured ? 'loading' : 'unconfigured'
  );
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // 本機預覽模式（僅當 Firebase 尚未設定且使用者主動點選時啟用）
  useEffect(() => {
    if (!isDemoMode) return;
    setProfile(getDemoCurrentUser());
    setPhase('ready');
    return subscribeDemoStore(() => {
      setProfile(getDemoCurrentUser());
    });
  }, [isDemoMode]);

  // 正式 Firebase Auth 監聽
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db || isDemoMode) {
      return;
    }

    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setFirebaseUser(user);
      setAuthError(null);

      if (!user) {
        setProfile(null);
        setPhase('signed_out');
        return;
      }

      setPhase('loading');
      try {
        const passRef = doc(db!, 'member_passes', user.uid);
        const passSnap = await getDoc(passRef);

        if (!passSnap.exists()) {
          setProfile(null);
          setPhase('needs_passcode');
          return;
        }

        const userRef = doc(db!, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          const initialName = (user.displayName || '運動夥伴')
            .trim()
            .slice(0, 24);
          await setDoc(userRef, {
            uid: user.uid,
            displayName: initialName || '運動夥伴',
            avatarType: 'preset',
            avatarValue: 'preset-hiker',
            favSports: ['hiking'],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        unsubscribeProfile = onSnapshot(
          userRef,
          (snap) => {
            if (snap.exists()) {
              const data = snap.data();
              setProfile({
                uid: user.uid,
                displayName: data.displayName || '運動夥伴',
                avatarType: data.avatarType === 'upload' ? 'upload' : 'preset',
                avatarValue: data.avatarValue || 'preset-hiker',
                favSports: Array.isArray(data.favSports) ? data.favSports : [],
                completedBaiyue: parseCompletedBaiyue(data.completedBaiyue),
                completedMajors: parseCompletedMajors(data.completedMajors),
                createdAt: data.createdAt?.toDate?.(),
                updatedAt: data.updatedAt?.toDate?.(),
              });
              setPhase('ready');
            }
          },
          (err) => {
            setAuthError(mapFirebaseErrorToZhTW(err));
          }
        );
      } catch (err) {
        setAuthError(mapFirebaseErrorToZhTW(err));
        setPhase('signed_out');
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, [isDemoMode]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) return;
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapFirebaseErrorToZhTW(err));
    }
  }, []);

  const verifyPasscode = useCallback(
    async (passcode: string) => {
      if (!db || !firebaseUser) return;
      const trimmed = passcode.trim();
      if (!trimmed) {
        setAuthError('請輸入群組通關密語。');
        return;
      }

      setAuthError(null);
      try {
        const passcodeHash = await sha256Hex(trimmed);
        await setDoc(doc(db, 'member_passes', firebaseUser.uid), {
          passcodeHash,
          verifiedAt: serverTimestamp(),
        });

        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        const initialName = (firebaseUser.displayName || '運動夥伴')
          .trim()
          .slice(0, 24);

        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            displayName: initialName || '運動夥伴',
            avatarType: 'preset',
            avatarValue: 'preset-hiker',
            favSports: ['hiking'],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const freshSnap = await getDoc(userRef);
        if (freshSnap.exists()) {
          const data = freshSnap.data();
          setProfile({
            uid: firebaseUser.uid,
            displayName: data.displayName || initialName || '運動夥伴',
            avatarType: data.avatarType === 'upload' ? 'upload' : 'preset',
            avatarValue: data.avatarValue || 'preset-hiker',
            favSports: Array.isArray(data.favSports) ? data.favSports : [],
            completedBaiyue: parseCompletedBaiyue(data.completedBaiyue),
            completedMajors: parseCompletedMajors(data.completedMajors),
          });
        }
        setPhase('ready');
      } catch (err) {
        setAuthError(mapFirebaseErrorToZhTW(err));
      }
    },
    [firebaseUser]
  );

  const updateProfile = useCallback(
    async (
      patch: Pick<UserProfile, 'displayName' | 'avatarType' | 'avatarValue'>
    ) => {
      const cleanName = patch.displayName.trim();
      if (!cleanName || cleanName.length > 24) {
        throw new Error('顯示名稱須為 1～24 個字元。');
      }

      if (isDemoMode) {
        updateDemoCurrentUser({ ...patch, displayName: cleanName });
        return;
      }

      if (!db || !firebaseUser) {
        throw new Error('尚未登入，無法儲存個人設定。');
      }

      try {
        await setDoc(
          doc(db, 'users', firebaseUser.uid),
          {
            uid: firebaseUser.uid,
            displayName: cleanName,
            avatarType: patch.avatarType,
            avatarValue: patch.avatarValue,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [firebaseUser, isDemoMode]
  );

  const updateCompletedBaiyue = useCallback(
    async (nextMap: Record<string, CompletedBaiyueEntry>) => {
      if (isDemoMode) {
        updateDemoCompletedBaiyue(nextMap);
        return;
      }

      if (!db || !firebaseUser || !profile) {
        throw new Error('尚未登入，無法儲存百岳進度。');
      }

      try {
        await setDoc(
          doc(db, 'users', firebaseUser.uid),
          {
            uid: firebaseUser.uid,
            displayName: profile.displayName,
            avatarType: profile.avatarType,
            avatarValue: profile.avatarValue,
            completedBaiyue: nextMap,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [firebaseUser, isDemoMode, profile]
  );

  const updateCompletedMajors = useCallback(
    async (nextMap: Record<string, CompletedMajorEntry>) => {
      if (isDemoMode) {
        updateDemoCompletedMajors(nextMap);
        return;
      }

      if (!db || !firebaseUser || !profile) {
        throw new Error('尚未登入，無法儲存七大馬進度。');
      }

      try {
        await setDoc(
          doc(db, 'users', firebaseUser.uid),
          {
            uid: firebaseUser.uid,
            displayName: profile.displayName,
            avatarType: profile.avatarType,
            avatarValue: profile.avatarValue,
            completedMajors: nextMap,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [firebaseUser, isDemoMode, profile]
  );

  const signOut = useCallback(async () => {
    setAuthError(null);
    if (isDemoMode) {
      setIsDemoMode(false);
      setProfile(null);
      setPhase(isFirebaseConfigured ? 'signed_out' : 'unconfigured');
      return;
    }
    if (auth) {
      await firebaseSignOut(auth);
    }
  }, [isDemoMode]);

  const enterDemoMode = useCallback(() => {
    if (isFirebaseConfigured) return;
    setAuthError(null);
    setIsDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    setProfile(null);
    setPhase(isFirebaseConfigured ? 'signed_out' : 'unconfigured');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        phase,
        isDemoMode,
        firebaseUser,
        profile,
        authError,
        clearError: () => setAuthError(null),
        signInWithGoogle,
        verifyPasscode,
        updateProfile,
        updateCompletedBaiyue,
        updateCompletedMajors,
        signOut,
        enterDemoMode,
        exitDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth 必須在 AuthProvider 內使用');
  }
  return ctx;
}
