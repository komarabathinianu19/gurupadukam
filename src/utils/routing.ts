import type { AuthState } from '@/context/AuthContext';

export type AppRoute =
  | '/(tabs)'
  | '/(auth)/complete-registration'
  | '/(auth)/session-problem'
  | '/pro/payment'
  | '/pro/restricted'
  | '/pro';

/**
 * Single source of truth for role-aware routing, based on TRUSTED server-side state
 * (payment/account status are written only by Cloud Functions).
 */
export function resolveRoute(a: AuthState): AppRoute {
  if (!a.firebaseUser) return '/(tabs)';
  if (a.error) return '/(auth)/session-problem';
  if (a.role === 'user') return '/(tabs)';
  if (a.role === 'purohit' && a.purohitProfile) {
    const { accountStatus, paymentStatus } = a.purohitProfile;
    if (accountStatus === 'suspended') return '/pro/restricted';
    if (accountStatus === 'active' && paymentStatus === 'verified') return '/pro';
    return '/pro/payment'; // unpaid | pending | failed
  }
  return '/(auth)/complete-registration';
}
