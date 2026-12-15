import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  addDemoMember,
  getDemoUsersMap,
  removeDemoMember,
  renameDemoMember,
  subscribeDemoStore,
} from '../lib/demoStore';
import { mapFirebaseErrorToZhTW } from '../lib/errorMessages';
import { useAuth } from './AuthContext';
import type { UserProfile } from '../types/models';

interface UsersContextValue {
  usersById: Record<string, UserProfile>;
  memberCount: number;
  loading: boolean;
  addMember: (displayName: string, avatarValue: string) => Promise<void>;
  renameMember: (uid: string, displayName: string) => Promise<void>;
  removeMember: (uid: string) => Promise<void>;
}

const UsersContext = createContext<UsersContextValue>({
  usersById: {},
  memberCount: 0,
  loading: true,
  addMember: async () => {},
  renameMember: async () => {},
  removeMember: async () => {},
});

export function UsersProvider({ children }: { children: ReactNode }) {
  const { phase, isDemoMode, profile } = useAuth();
  const [usersById, setUsersById] = useState<Record<string, UserProfile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (phase !== 'ready') {
      setUsersById({});
      setLoading(false);
      return;
    }

    if (isDemoMode) {
      setUsersById(getDemoUsersMap());
      setLoading(false);
      return subscribeDemoStore(() => {
        setUsersById(getDemoUsersMap());
      });
    }

    if (!db) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const next: Record<string, UserProfile> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          next[docSnap.id] = {
            uid: docSnap.id,
            displayName: data.displayName || '運動夥伴',
            avatarType: data.avatarType === 'upload' ? 'upload' : 'preset',
            avatarValue: data.avatarValue || 'preset-hiker',
            favSports: Array.isArray(data.favSports) ? data.favSports : [],
            createdAt: data.createdAt?.toDate?.(),
            updatedAt: data.updatedAt?.toDate?.(),
          };
        });
        setUsersById(next);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [phase, isDemoMode]);

  const addMember = useCallback(
    async (displayName: string, avatarValue: string) => {
      const cleanName = displayName.trim();
      if (!cleanName || cleanName.length > 24) {
        throw new Error('成員名稱須為 1～24 個字元。');
      }

      if (isDemoMode) {
        addDemoMember(cleanName, avatarValue);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        const uid = `member_${Date.now()}`;
        await setDoc(doc(db, 'users', uid), {
          uid,
          displayName: cleanName,
          avatarType: 'preset',
          avatarValue: avatarValue || 'preset-hiker',
          favSports: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [isDemoMode]
  );

  const renameMember = useCallback(
    async (uid: string, displayName: string) => {
      const cleanName = displayName.trim();
      if (!cleanName || cleanName.length > 24) {
        throw new Error('成員名稱須為 1～24 個字元。');
      }

      if (isDemoMode) {
        renameDemoMember(uid, cleanName);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: cleanName,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [isDemoMode]
  );

  const removeMember = useCallback(
    async (uid: string) => {
      if (uid === profile?.uid) {
        throw new Error('無法移除自己的帳號。');
      }

      if (isDemoMode) {
        removeDemoMember(uid);
        return;
      }
      if (!db) throw new Error('資料庫尚未就緒。');

      try {
        await deleteDoc(doc(db, 'users', uid));
      } catch (err) {
        throw new Error(mapFirebaseErrorToZhTW(err));
      }
    },
    [isDemoMode, profile?.uid]
  );

  return (
    <UsersContext.Provider
      value={{
        usersById,
        memberCount: Object.keys(usersById).length,
        loading,
        addMember,
        renameMember,
        removeMember,
      }}
    >
      {children}
    </UsersContext.Provider>
  );
}

export function useUsers(): UsersContextValue {
  return useContext(UsersContext);
}
