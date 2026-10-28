// Gives an email/password account the `admin` claim so it can sign in to the admin console.
//   1) Firebase console > Authentication > Sign-in method > enable "Email/Password" (used only by the admin console).
//   2) Firebase console > Project settings > Service accounts > Generate new private key (keep it OUT of git).
//   3) cd functions && npm install
//      GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json node scripts/set-admin.mjs admin@example.com "A-strong-password"
//      (password only needed the first time, to create the account; omit it to make an existing account an admin)
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const [email, password] = process.argv.slice(2);
if (!email) { console.error('Usage: node scripts/set-admin.mjs <email> [password]'); process.exit(1); }

initializeApp();
const auth = getAuth();
let user;
try {
  user = await auth.getUserByEmail(email);
} catch {
  if (!password || password.length < 8) { console.error('No such user. Pass a password (8+ characters) to create the account.'); process.exit(1); }
  user = await auth.createUser({ email, password, emailVerified: true });
  console.log('Created user', user.uid);
}
await auth.setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: true });
console.log(`${email} is now an admin. Sign out and in again in the console to pick up the claim.`);
