import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type LocationState = { city: string | null; setCity: (c: string | null) => void };
const LocationContext = createContext<LocationState | null>(null);

/** City is chosen manually. No device-location permission is requested in Stage 1. */
export function LocationProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState<string | null>(null);
  const value = useMemo(() => ({ city, setCity }), [city]);
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation(): LocationState {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used inside LocationProvider');
  return ctx;
}
