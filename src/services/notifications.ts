import { collection, doc, getDocs, query, updateDoc, where } from '@react-native-firebase/firestore';
import { getDb } from './firebase';
import type { AppNotification } from '@/types';

export async function listNotifications(uid: string): Promise<AppNotification[]> {
  const snap = await getDocs(query(collection(getDb(), 'notifications'), where('userId', '==', uid)));
  return snap.docs.map((d) => ({ ...(d.data() as Omit<AppNotification, 'id'>), id: d.id }));
}
export const markRead = (id: string) => updateDoc(doc(getDb(), 'notifications', id), { read: true });
