import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { watchAuth } from '@/services/auth';
import type { FirebaseUser } from '@/services/firebase';
import { isFirebaseConfigured } from '@/services/config';
import { watchPurohitProfile, watchUserProfile } from '@/services/profiles';
import type { PurohitProfile, Session, UserProfile } from '@/types';

export type AuthState = {
  configured: boolean;
  /** 'initializing' until the stored session AND its profile have loaded (or timed out). */
  status: 'initializing' | 'ready';
  firebaseUser: FirebaseUser | null;
  role: 'user' | 'purohit' | 'none' | null;
  userProfile: UserProfile | null;
  purohitProfile: PurohitProfile | null;
  session: Session | null;
  error: string | null;
  retry: () => void;
};

const AuthContext = createContext<AuthState | null>(null);
const PROFILE_TIMEOUT_MS = 15000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthState['status']>('initializing');
  const [firebaseUser, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [purohitProfile, setPurohitProfile] = useState<PurohitProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setStatus('ready');
      return;
    }
    let unsubProfiles: (() => void)[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clear = () => {
      unsubProfiles.forEach((u) => u());
      unsubProfiles = [];
      if (timer) clearTimeout(timer);
    };

    const unsubAuth = watchAuth((u) => {
      clear();
      setUser(u);
      setUserProfile(null);
      setPurohitProfile(null);
      setError(null);
      if (!u) {
        setStatus('ready');
        return;
      }
      setStatus('initializing');
      const loaded = { user: false, purohit: false };
      const done = () => loaded.user && loaded.purohit && setStatus('ready');
      const fail = (e: Error) => {
        setError(e.message || 'Could not load your account');
        setStatus('ready');
      };
      timer = setTimeout(() => fail(new Error('Loading your account timed out. Check your connection.')), PROFILE_TIMEOUT_MS);
      unsubProfiles = [
        watchUserProfile(u.uid, (p) => { setUserProfile(p); loaded.user = true; done(); }, fail),
        watchPurohitProfile(u.uid, (p) => { setPurohitProfile(p); loaded.purohit = true; done(); }, fail),
      ];
    });
    return () => {
      unsubAuth();
      clear();
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const value = useMemo<AuthState>(() => {
    const role: AuthState['role'] = !firebaseUser ? null : userProfile ? 'user' : purohitProfile ? 'purohit' : 'none';
    const session: Session | null =
      firebaseUser && (role === 'user' || role === 'purohit')
        ? { uid: firebaseUser.uid, role, displayName: userProfile?.name ?? purohitProfile?.name ?? firebaseUser.displayName }
        : null;
    return { configured: isFirebaseConfigured, status, firebaseUser, role, userProfile, purohitProfile, session, error, retry };
  }, [status, firebaseUser, userProfile, purohitProfile, error, retry]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
