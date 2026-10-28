import { doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { getDb, type FirebaseUser } from './firebase';
import { normalizePhone } from '@/utils/validation';
import type { PurohitEditable, PurohitProfile, UserProfile } from '@/types';

/** The phone number always comes from the verified Firebase login, never from a form field. */
const verifiedPhone = (user: FirebaseUser) => {
  const n = user.phoneNumber ? normalizePhone(user.phoneNumber) : null;
  if (!n) throw new Error('Your mobile number is not verified. Please log in again.');
  return n;
};

export async function createUserProfile(user: FirebaseUser, input: { name: string }) {
  await setDoc(doc(getDb(), 'users', user.uid), {
    role: 'user',
    name: input.name.trim(),
    phone: verifiedPhone(user),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateUserProfile(uid: string, input: { name: string }) {
  await updateDoc(doc(getDb(), 'users', uid), {
    name: input.name.trim(),
    updatedAt: serverTimestamp(),
  });
}

/** New purohits always start as payment_required/unpaid. Rules reject anything else. */
export async function createPurohitProfile(user: FirebaseUser, p: PurohitEditable) {
  await setDoc(doc(getDb(), 'purohits', user.uid), {
    role: 'purohit',
    ...clean(p),
    phone: verifiedPhone(user),
    accountStatus: 'payment_required',
    paymentStatus: 'unpaid',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updatePurohitProfile(uid: string, p: PurohitEditable) {
  const { phone: _phone, ...rest } = clean(p); // the verified phone number is never edited from the form
  await updateDoc(doc(getDb(), 'purohits', uid), { ...rest, updatedAt: serverTimestamp() });
}

function clean(p: PurohitEditable): PurohitEditable {
  const pricing: Record<string, number> = {};
  for (const id of p.serviceIds) {
    const v = p.pricing[id];
    if (typeof v === 'number') pricing[id] = v;
  }
  return {
    name: p.name.trim(),
    phone: p.phone,
    city: p.city.trim(),
    serviceLocations: p.serviceLocations.map((s) => s.trim()).filter(Boolean),
    languages: p.languages,
    experienceYears: p.experienceYears,
    serviceIds: p.serviceIds,
    bio: p.bio.trim(),
    pricing,
  };
}

export function watchUserProfile(uid: string, onData: (p: UserProfile | null) => void, onError: (e: Error) => void): () => void {
  return onSnapshot(doc(getDb(), 'users', uid), (s) => onData(s.exists() ? (s.data() as UserProfile) : null), onError);
}
export function watchPurohitProfile(uid: string, onData: (p: PurohitProfile | null) => void, onError: (e: Error) => void): () => void {
  return onSnapshot(doc(getDb(), 'purohits', uid), (s) => onData(s.exists() ? (s.data() as PurohitProfile) : null), onError);
}
