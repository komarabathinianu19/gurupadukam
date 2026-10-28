import { collection, getDocs, query, where } from '@react-native-firebase/firestore';
import { getDb } from './firebase';
import type { Booking } from '@/types';

/** Queries are scoped by the owner field so they satisfy the security rules. */
export async function listBookings(role: 'user' | 'purohit', uid: string): Promise<Booking[]> {
  const field = role === 'user' ? 'userId' : 'purohitId';
  const snap = await getDocs(query(collection(getDb(), 'bookings'), where(field, '==', uid)));
  return snap.docs
    .map((d) => ({ ...(d.data() as Omit<Booking, 'id'>), id: d.id }))
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO));
}
