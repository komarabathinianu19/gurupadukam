import { useCallback, useEffect, useState } from 'react';
import { catalogService } from '@/services/catalog';
import type { Purohit } from '@/types';

export function usePurohits() {
  const [data, setData] = useState<Purohit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    catalogService
      .listPurohits()
      .then((d) => active && (setData(d), setError(null)))
      .catch((e: unknown) => active && setError(e instanceof Error ? e.message : 'Something went wrong'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { data, loading, error, reload };
}
