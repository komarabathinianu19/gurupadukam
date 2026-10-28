/**
 * Firebase is configured natively through google-services.json (Android) which Expo copies in at build time
 * (see app.json -> android.googleServicesFile). There are no EXPO_PUBLIC_FIREBASE_* keys any more.
 */
export const functionsRegion = process.env.EXPO_PUBLIC_FIREBASE_FUNCTIONS_REGION || 'asia-south1';

export const isFirebaseConfigured = true;

export const NOT_CONFIGURED_MESSAGE =
  'Firebase is not configured. Add google-services.json to the project root and rebuild the app (see README).';
