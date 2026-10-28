import { collection, doc, getDoc, getDocs, limit, orderBy, query } from '@react-native-firebase/firestore';
import { getDb } from './firebase';
import type { Purohit } from '@/types';

export interface CatalogService {
  listPurohits(): Promise<Purohit[]>;
  getPurohit(id: string): Promise<Purohit | null>;
}

type PublicDoc = Omit<Purohit, 'id' | 'isVerified'> & { isVerified?: boolean };
const toPurohit = (id: string, d: PublicDoc): Purohit => ({ ...d, id, isVerified: d.isVerified === true });

/** Reads ONLY publicPurohits (backend-written, no contact details, active + payment-verified purohits). */
export const catalogService: CatalogService = {
  async listPurohits() {
    const snap = await getDocs(query(collection(getDb(), 'publicPurohits'), orderBy('createdAt', 'desc'), limit(100)));
    return snap.docs.map((d) => toPurohit(d.id, d.data() as PublicDoc));
  },
  async getPurohit(id) {
    const s = await getDoc(doc(getDb(), 'publicPurohits', id));
    return s.exists() ? toPurohit(s.id, s.data() as PublicDoc) : null;
  },
};
