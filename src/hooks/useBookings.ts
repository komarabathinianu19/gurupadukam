import { useCallback, useEffect, useState } from 'react';
import { listBookings } from '@/services/bookings';
import type { Booking } from '@/types';

export function useBookings(role: 'user' | 'purohit', uid: string | undefined) {
  const [data, setData] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!uid) return;
    let active = true;
    setLoading(true);
    listBookings(role, uid).then((d) => active && (setData(d), setError(null))).catch((e: unknown) => active && setError(e instanceof Error ? e.message : 'Failed to load bookings')).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [role, uid, n]);
  return { data, loading, error, reload: useCallback(() => setN((x) => x + 1), []) };
}
