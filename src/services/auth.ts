import {
  PhoneAuthProvider,
  deleteUser,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPhoneNumber,
  signOut as fbSignOut,
  updateProfile,
  type ConfirmationResult,
} from '@react-native-firebase/auth';
import { doc, getDoc } from '@react-native-firebase/firestore';
import { getDb, getFirebaseAuth, type FirebaseUser } from './firebase';
import { createUserProfile } from './profiles';
import { normalizePhone } from '@/utils/validation';
import type { UserRole } from '@/types';

export const watchAuth = (cb: (u: FirebaseUser | null) => void) => onAuthStateChanged(getFirebaseAuth(), cb);

export async function roleOf(uid: string): Promise<UserRole | null> {
  const db = getDb();
  const [u, p] = await Promise.all([getDoc(doc(db, 'users', uid)), getDoc(doc(db, 'purohits', uid))]);
  return u.exists() ? 'user' : p.exists() ? 'purohit' : null;
}

/** An OTP that has been sent. `confirm` signs the user in; on Android it may already be signed in via auto-read. */
export type OtpSession = { confirm: (code: string) => Promise<{ user: FirebaseUser; isNewUser: boolean }> };

/**
 * Sends the SMS code. On Android, Firebase reads the SMS automatically (SMS Retriever / instant verification) and signs the
 * user in on its own: watch `watchAuth` for that, the code box then never needs to be typed.
 */
export async function sendOtp(phone: string): Promise<OtpSession> {
  const e164 = normalizePhone(phone);
  if (!e164) throw new Error('Enter a valid 10-digit Indian mobile number');
  const confirmation: ConfirmationResult = await signInWithPhoneNumber(getFirebaseAuth(), e164);
  return {
    async confirm(code: string) {
      const cred = await confirmation.confirm(code);
      if (!cred) throw new Error('Could not verify the code. Please try again.');
      return { user: cred.user, isNewUser: cred.additionalUserInfo?.isNewUser === true };
    },
  };
}

/** Result of finishing a login/registration attempt after the phone was verified. */
export type FinishResult =
  | { kind: 'signed-in' } //                       existing account of the expected type
  | { kind: 'created-user' } //                    devotee profile just created
  | { kind: 'needs-purohit-details' } //           purohit must now fill in the rest of the profile
  | { kind: 'resume-registration' } //             phone verified earlier, profile never finished
  | { kind: 'rejected'; message: string }; //      wrong tab / no such account (already signed out)

/**
 * Decides what to do with a freshly verified phone number. Keeps devotee and purohit accounts separate and
 * never leaves half-created accounts around.
 */
export async function finishPhoneAuth(opts: {
  mode: 'login' | 'register';
  role: UserRole;
  name: string;
  user: FirebaseUser;
  isNewUser: boolean;
}): Promise<FinishResult> {
  const { mode, role, name, user, isNewUser } = opts;
  const auth = getFirebaseAuth();
  const existing = await roleOf(user.uid);
  const other = role === 'user' ? 'a purohit' : 'a devotee';
  const otherTab = role === 'user' ? 'Purohit' : 'Devotee';

  if (existing && existing !== role) {
    await fbSignOut(auth);
    return { kind: 'rejected', message: `This mobile number is registered as ${other}. Switch to the “${otherTab}” tab.` };
  }
  if (existing === role) return { kind: 'signed-in' };

  // No profile yet.
  if (mode === 'login') {
    if (isNewUser) {
      await deleteUser(user).catch(() => fbSignOut(auth));
      return { kind: 'rejected', message: 'No account found for this number. Tap “Create account” to register.' };
    }
    return { kind: 'resume-registration' };
  }
  if (role === 'user') {
    await updateProfile(user, { displayName: name.trim() }).catch(() => undefined);
    await createUserProfile(user, { name });
    return { kind: 'created-user' };
  }
  await updateProfile(user, { displayName: name.trim() }).catch(() => undefined);
  return { kind: 'needs-purohit-details' };
}

export const signOut = () => fbSignOut(getFirebaseAuth());

// Kept for completeness: lets a caller build a credential from a verification id (e.g. manual flows).
export const credentialFrom = (verificationId: string, code: string) => PhoneAuthProvider.credential(verificationId, code);
export const signInWithOtpCredential = (verificationId: string, code: string) =>
  signInWithCredential(getFirebaseAuth(), credentialFrom(verificationId, code));
