# Gurupadukam.com – Stage 2 (Auth, Payments, Dashboards)

Expo SDK 58 · React Native 0.88 · TypeScript (strict) · Expo Router · Firebase Phone Auth (OTP) + Firestore · Cloud Functions · Razorpay

All dummy data has been removed. The app shows **only real Firestore data** and honest loading / empty / error states.
Until you configure Firebase, the app runs but shows "Firebase is not configured" and login/registration are disabled.

## 1. What you must set up yourself (needs your accounts)
| Item | Why |
|---|---|
| Firebase project (**Blaze plan**) | Cloud Functions require the pay-as-you-go plan (a free quota applies) |
| Razorpay account + API keys + webhook | The ₹1 payment cannot be simulated; without keys payment simply fails with an error |
| Firebase CLI login | To deploy rules and functions |

## 2. Firebase setup (phone + OTP login)
1. [console.firebase.google.com](https://console.firebase.google.com) → open your project.
2. **Build → Authentication → Sign-in method → Phone → Enable.** (Optional while testing: add *Phone numbers for testing*, e.g. +91 90000 00000 → code 123456, so no SMS is sent.)
3. **Build → Firestore Database → Create database** (production mode, e.g. `asia-south1`).
4. **Project settings → Your apps → Add app → Android.** Package name: `com.gurupadukam.app`. Add your **SHA-1 and SHA-256** (see step 5), then **download `google-services.json` and put it in the project root** (next to `package.json`). Phone auth and OTP auto-read do not work without the SHA keys.
5. Get the SHA keys: run `eas credentials` (Android → development/production keystore) or, for a local debug build, `cd android && ./gradlew signingReport`. Add every keystore you build with (development AND production) in Firebase → Project settings → your Android app.
6. Phone SMS in production needs the **Blaze plan**. Use test numbers while developing.
7. Re-deploy the rules (they now check the OTP-verified phone number): `firebase deploy --only firestore:rules`.

> The app uses the native Firebase SDK (`@react-native-firebase`) so Android can read the OTP SMS automatically. This **does not run in Expo Go** – use a development build (section 4).

## 3. Deploy security rules and functions
```bash
npm install -g firebase-tools
firebase login
copy .firebaserc.example .firebaserc      # then edit YOUR_FIREBASE_PROJECT_ID
firebase deploy --only firestore:rules,firestore:indexes
cd functions && npm install && cd ..
```

### Razorpay
1. [dashboard.razorpay.com](https://dashboard.razorpay.com) → start in **Test Mode** → Settings → API Keys → generate. Note the **Key ID** and **Key Secret**.
2. Put the Key ID (not secret) in `functions/.env`: `RAZORPAY_KEY_ID=rzp_test_xxxx` (see `functions/.env.example`).
3. Store the secrets (never in files):
   ```bash
   firebase functions:secrets:set RAZORPAY_KEY_SECRET
   firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET   # choose any long random string; reuse it in step 5
   ```
4. Deploy: `firebase deploy --only functions`. Note the `razorpayWebhook` URL it prints
   (`https://asia-south1-<project>.cloudfunctions.net/razorpayWebhook`).
5. Razorpay → Settings → **Webhooks → Add**: that URL, the same secret, events **payment.captured, payment.authorized, payment.failed, order.paid**.
6. Test with Razorpay test cards/UPI. Switch to Live keys only after testing (update `RAZORPAY_KEY_ID` and re-set the secrets, redeploy).

Payment flow: app asks `createRegistrationOrder` → Razorpay checkout (WebView) → app calls `verifyRegistrationPayment` → server checks the **signature**, fetches the payment **from Razorpay**, requires **captured, 100 paise, INR, same order**, then in one Firestore transaction sets `paymentStatus=verified` and `accountStatus=active`. The webhook does the same independently (signature-verified, idempotent by event id), and `syncRegistrationPayment` recovers if the app closed mid-payment. The app's success callback is **never trusted on its own**. A trigger (`syncPublicPurohit`) copies only non-private fields to `publicPurohits/{uid}` for active, verified purohits.

## 4. Run the app (development build, not Expo Go)
```bash
npm install
# Option A - cloud build (no Android Studio):
npx eas-cli login
npm run build:dev            # installs a development APK; open it on your phone
npm start                    # then press "a" / scan the QR with the dev build
# Option B - local build with Android Studio + a connected phone:
npm run android
```
Splash screen: `assets/splash.mp4` (your 5-second video) plays once, full-screen, every time the app opens, then the app continues. Replace the file (same name) to change it. Set `MUTED = false` in `app/index.tsx` if it has sound.

## 5. Data model
- `users/{uid}` – devotee profile (private, verified phone). `purohits/{uid}` – purohit **private** profile incl. verified phone, `accountStatus` (`payment_required|active|suspended`), `paymentStatus` (`unpaid|pending|failed|verified`) – status fields are **server-written only**.
- `publicPurohits/{uid}` – public listing (no phone), backend-written. `registrationPayments/{orderId}` – payment records (backend-written). `bookings`, `notifications` – rules ready; backend/booking UI come later. `webhookEvents` – dedupe records.
- Account with no profile document = *incomplete registration* → "Complete registration" screen.
- Suspend a purohit by setting `accountStatus: "suspended"` in the Firebase console (admin access). Their public listing is removed automatically and they see the restricted screen.

## 6. Routing (`src/utils/routing.ts`)
guest/devotee → `/(tabs)` · no profile → `/(auth)/complete-registration` · purohit unpaid/pending/failed → `/pro/payment` · active+verified → `/pro` (dashboard) · suspended → `/pro/restricted` · load failure → `/(auth)/session-problem`. Each area's layout re-checks this, so devotees cannot open `/pro/*` and purohits cannot use the devotee area.

## 7. Tests you can run
```bash
npm run typecheck        # app TypeScript
npm run test:functions   # signature / amount / currency / status logic (no network)
npm run test:rules       # Firestore security rules in the emulator (needs Java + internet)
```

## 8. Known limitations (be aware)
- **Not verified end-to-end by the author:** real Firebase auth, Firestore reads/writes, deployed functions, Razorpay checkout and webhook were not exercised (no credentials/network in the build environment). Test them in Razorpay *Test Mode* first.
- Firestore rules are covered by `npm run test:rules`, but that suite has not been executed by the author.
- Booking creation, booking-status updates, notifications creation and earnings are **not built yet**; those screens show honest empty states. Rules for bookings/notifications are in place.
- No App Check, rate limiting or Storage/profile photos yet (recommended before launch).
- The ₹1 fee proves a payment, not identity; the public `isVerified` flag stays `false` (reserved for future verification).
- Email verification is prompted but does not block use.

## 7. Admin web console
The admin site is a separate project (`gurupadukam-admin-web.zip`, same Firebase project). This app's backend already contains what it needs:
Firestore rules with admin read access, the `adminSetPurohitStatus` Cloud Function, and `functions/scripts/set-admin.mjs` to create the admin account.
Deploy them with `firebase deploy --only firestore:rules,functions`, then follow the README inside the admin project.
