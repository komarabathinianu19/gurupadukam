// Run with:  npm run test:rules   (requires Java + internet to download the Firestore emulator)
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import test, { after, before, beforeEach } from 'node:test';

let env;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'gurupadukam-rules-test', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const as = (uid, phone_number = '+919876543210') => env.authenticatedContext(uid, { phone_number }).firestore();
const userDoc = (o = {}) => ({ role: 'user', name: 'Asha Rao', phone: '+919876543210', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...o });
const purohitDoc = (o = {}) => ({
  role: 'purohit', name: 'Ramesh Sharma', phone: '+919876543210', city: 'Hyderabad',
  serviceLocations: ['Hyderabad'], languages: ['Telugu'], experienceYears: 10, serviceIds: ['ganesh-puja'],
  bio: 'Experienced purohit performing ceremonies for many years.', pricing: { 'ganesh-puja': 2100 },
  accountStatus: 'payment_required', paymentStatus: 'unpaid', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...o,
});
const seed = (fn) => env.withSecurityRulesDisabled((c) => fn(c.firestore()));

test('devotee can create own profile, not as another role, not for someone else', async () => {
  await assertSucceeds(setDoc(doc(as('u1'), 'users/u1'), userDoc()));
  await assertFails(setDoc(doc(as('u1'), 'users/u1'), userDoc({ role: 'admin' })));
  await assertFails(setDoc(doc(as('u2'), 'users/u1'), userDoc()));
  await assertFails(setDoc(doc(as('u1'), 'users/u1'), userDoc({ phone: '12345' })));
  await assertFails(setDoc(doc(as('u1', '+919111111111'), 'users/u1'), userDoc())); // phone must match the OTP-verified number
});

test('devotee profile is private and role/phone cannot be edited', async () => {
  await seed((db) => setDoc(doc(db, 'users/u1'), { role: 'user', name: 'Asha', phone: '+919876543210' }));
  await assertSucceeds(getDoc(doc(as('u1'), 'users/u1')));
  await assertFails(getDoc(doc(as('u2'), 'users/u1')));
  await assertFails(updateDoc(doc(as('u1'), 'users/u1'), { role: 'purohit', updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(as('u1'), 'users/u1'), { phone: '+919000000000', updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(as('u1'), 'users/u1'), { name: 'Asha R', updatedAt: serverTimestamp() }));
});

test('purohit can only self-register as unpaid/payment_required', async () => {
  await assertSucceeds(setDoc(doc(as('p1'), 'purohits/p1'), purohitDoc()));
  await assertFails(setDoc(doc(as('p1'), 'purohits/p1'), purohitDoc({ accountStatus: 'active' })));
  await assertFails(setDoc(doc(as('p1'), 'purohits/p1'), purohitDoc({ paymentStatus: 'verified' })));
  await assertFails(setDoc(doc(as('p1'), 'purohits/p1'), purohitDoc({ role: 'user' })));
});

test('purohit cannot grant themselves active/verified; can edit profile fields', async () => {
  await seed((db) => setDoc(doc(db, 'purohits/p1'), { ...purohitDoc(), createdAt: new Date(), updatedAt: new Date() }));
  await assertFails(updateDoc(doc(as('p1'), 'purohits/p1'), { accountStatus: 'active', updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(as('p1'), 'purohits/p1'), { paymentStatus: 'verified', updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(as('p1'), 'purohits/p1'), { registrationPaymentId: 'pay_x', updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(as('p1'), 'purohits/p1'), { city: 'Pune', updatedAt: serverTimestamp() }));
  await assertFails(getDoc(doc(as('p2'), 'purohits/p1'))); // other purohits cannot read private data
});

test('a devotee profile and a purohit profile cannot coexist for one uid', async () => {
  await seed((db) => setDoc(doc(db, 'users/x1'), { role: 'user', name: 'X', phone: '+919876543210' }));
  await assertFails(setDoc(doc(as('x1'), 'purohits/x1'), purohitDoc()));
});

test('public listing is world-readable but never client-writable', async () => {
  await seed((db) => setDoc(doc(db, 'publicPurohits/p1'), { name: 'Ramesh' }));
  await assertSucceeds(getDoc(doc(env.unauthenticatedContext().firestore(), 'publicPurohits/p1')));
  await assertFails(setDoc(doc(as('p1'), 'publicPurohits/p1'), { name: 'Hacked' }));
  await assertFails(deleteDoc(doc(as('p1'), 'publicPurohits/p1')));
});

test('registrationPayments: owner read only, no client writes', async () => {
  await seed((db) => setDoc(doc(db, 'registrationPayments/order_1'), { uid: 'p1', status: 'created' }));
  await assertSucceeds(getDoc(doc(as('p1'), 'registrationPayments/order_1')));
  await assertFails(getDoc(doc(as('p2'), 'registrationPayments/order_1')));
  await assertFails(updateDoc(doc(as('p1'), 'registrationPayments/order_1'), { status: 'verified' }));
  await assertFails(setDoc(doc(as('p1'), 'registrationPayments/order_2'), { uid: 'p1', status: 'verified' }));
});

test('bookings visible only to the customer and the assigned purohit', async () => {
  await seed((db) => setDoc(doc(db, 'bookings/b1'), { userId: 'u1', purohitId: 'p1', serviceId: 'ganesh-puja', dateISO: '2027-01-01', status: 'requested' }));
  await assertSucceeds(getDoc(doc(as('u1'), 'bookings/b1')));
  await assertSucceeds(getDoc(doc(as('p1'), 'bookings/b1')));
  await assertFails(getDoc(doc(as('u2'), 'bookings/b1')));
  await assertFails(getDoc(doc(as('p2'), 'bookings/b1')));
  await assertSucceeds(updateDoc(doc(as('p1'), 'bookings/b1'), { status: 'confirmed', updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(as('u1'), 'bookings/b1'), { status: 'completed', updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(as('u2'), 'bookings/b1'), { status: 'cancelled', updatedAt: serverTimestamp() }));
});

test('unknown collections are denied', async () => {
  await assertFails(setDoc(doc(as('u1'), 'webhookEvents/e1'), { a: 1 }));
  await assertFails(getDoc(doc(as('u1'), 'anything/else')));
});

test('admin claim can read everything but write nothing directly', async () => {
  await seed(async (db) => {
    await setDoc(doc(db, 'users/u1'), { role: 'user', name: 'Asha', phone: '+919876543210' });
    await setDoc(doc(db, 'purohits/p1'), { role: 'purohit', name: 'Ramesh', accountStatus: 'active', paymentStatus: 'verified' });
    await setDoc(doc(db, 'bookings/b1'), { userId: 'u1', purohitId: 'p1', status: 'requested' });
  });
  const admin = env.authenticatedContext('admin1', { admin: true }).firestore();
  await assertSucceeds(getDoc(doc(admin, 'users/u1')));
  await assertSucceeds(getDoc(doc(admin, 'purohits/p1')));
  await assertSucceeds(getDoc(doc(admin, 'bookings/b1')));
  await assertFails(updateDoc(doc(admin, 'purohits/p1'), { accountStatus: 'suspended', updatedAt: serverTimestamp() })); // goes through the Cloud Function
  await assertFails(getDoc(doc(as('u9'), 'purohits/p1')));
});
