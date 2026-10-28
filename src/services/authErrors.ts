/** Maps Firebase error codes to friendly messages. */
export function friendlyError(e: unknown): string {
  const code = typeof e === 'object' && e !== null && 'code' in e ? String((e as { code: unknown }).code) : '';
  const map: Record<string, string> = {
    'auth/invalid-phone-number': 'That mobile number is not valid.',
    'auth/invalid-verification-code': 'Incorrect OTP. Check the code and try again.',
    'auth/code-expired': 'This OTP has expired. Tap “Resend OTP”.',
    'auth/session-expired': 'This OTP has expired. Tap “Resend OTP”.',
    'auth/missing-code': 'Enter the 6-digit OTP.',
    'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
    'auth/quota-exceeded': 'SMS limit reached for now. Please try again later.',
    'auth/network-request-failed': 'No internet connection. Check your network and try again.',
    'auth/operation-not-allowed': 'Phone sign-in is not enabled in Firebase. Enable it under Authentication > Sign-in method.',
    'auth/app-not-authorized': 'This build is not authorised for phone sign-in. Add its SHA-1/SHA-256 keys in Firebase and download google-services.json again.',
    'auth/missing-client-identifier': 'App verification failed. Add this build’s SHA-1/SHA-256 keys in Firebase and download google-services.json again.',
    'auth/captcha-check-failed': 'App verification failed. Please try again.',
    'auth/requires-recent-login': 'Please log in again to continue.',
    'auth/user-disabled': 'This account has been disabled.',
    'permission-denied': 'You do not have permission to do that.',
    'firestore/permission-denied': 'You do not have permission to do that.',
    'functions/unauthenticated': 'Please log in again.',
    'functions/unavailable': 'The server is unreachable. Try again shortly.',
    'unavailable': 'You appear to be offline. Try again shortly.',
    'firestore/unavailable': 'You appear to be offline. Try again shortly.',
  };
  if (map[code]) return map[code];
  if (e instanceof Error && e.message) return e.message;
  return 'Something went wrong. Please try again.';
}
