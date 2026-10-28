import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { finalizePayment } from './finalize';
import {
  capturePayment, createOrder, fetchOrderPayments, fetchPayment, REGISTRATION_AMOUNT_PAISE, CURRENCY,
  verifyCheckoutSignature, verifyWebhookSignature, type RzpCreds, type RzpPayment,
} from './razorpay';

initializeApp();
setGlobalOptions({ region: 'asia-south1', maxInstances: 10 });
const db = getFirestore();

const KEY_ID = defineString('RAZORPAY_KEY_ID');
const KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');
const WEBHOOK_SECRET = defineSecret('RAZORPAY_WEBHOOK_SECRET');
const creds = (): RzpCreds => ({ keyId: KEY_ID.value(), keySecret: KEY_SECRET.value() });

const requireUid = (auth: { uid: string } | undefined): string => {
  if (!auth) throw new HttpsError('unauthenticated', 'Please log in.');
  return auth.uid;
};

/** If Razorpay only authorized the payment (manual-capture accounts), capture exactly ₹1 then re-read it. */
async function settle(c: RzpCreds, p: RzpPayment): Promise<RzpPayment> {
  if (p.status === 'authorized' && p.amount === REGISTRATION_AMOUNT_PAISE && p.currency === CURRENCY) {
    try { return await capturePayment(c, p.id); } catch { return fetchPayment(c, p.id); }
  }
  return p;
}

/** 1) App asks for a ₹1 order. Amount and currency are fixed server-side. */
export const createRegistrationOrder = onCall({ secrets: [KEY_SECRET] }, async (req) => {
  const uid = requireUid(req.auth);
  const pur = await db.doc(`purohits/${uid}`).get();
  if (!pur.exists) throw new HttpsError('failed-precondition', 'Complete your purohit registration first.');
  const d = pur.data() as { accountStatus: string; paymentStatus: string };
  if (d.accountStatus === 'suspended') throw new HttpsError('permission-denied', 'Account is suspended.');
  if (d.paymentStatus === 'verified') throw new HttpsError('failed-precondition', 'Registration payment is already verified.');

  const c = creds();
  const order = await createOrder(c, uid).catch((e: Error) => { console.error('createOrder failed', e.message); throw new HttpsError('unavailable', 'Could not start the payment. Please try again.'); });
  await db.doc(`registrationPayments/${order.id}`).set({
    uid, orderId: order.id, amount: REGISTRATION_AMOUNT_PAISE, currency: CURRENCY, status: 'created',
    createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
  });
  return { orderId: order.id, keyId: c.keyId, amount: REGISTRATION_AMOUNT_PAISE, currency: CURRENCY };
});

/** 2) App reports the checkout result. The signature AND Razorpay's own record must both check out. */
export const verifyRegistrationPayment = onCall({ secrets: [KEY_SECRET] }, async (req) => {
  const uid = requireUid(req.auth);
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = (req.data ?? {}) as Record<string, unknown>;
  if (typeof orderId !== 'string' || typeof paymentId !== 'string' || typeof signature !== 'string') throw new HttpsError('invalid-argument', 'Missing payment details.');

  const reg = await db.doc(`registrationPayments/${orderId}`).get();
  if (!reg.exists || (reg.data() as { uid: string }).uid !== uid) throw new HttpsError('permission-denied', 'Unknown order.');
  const c = creds();
  if (!verifyCheckoutSignature(orderId, paymentId, signature, c.keySecret)) {
    await db.doc(`registrationPayments/${orderId}`).update({ lastReason: 'Invalid signature', updatedAt: FieldValue.serverTimestamp() });
    throw new HttpsError('permission-denied', 'Payment signature could not be verified.');
  }
  const payment = await settle(c, await fetchPayment(c, paymentId));
  const r = await finalizePayment(db, orderId, payment, 'client_verify');
  return { status: r.result, message: r.result === 'verified' ? undefined : r.reason };
});

/** 3) Re-check any unfinished order against Razorpay (app closed mid-payment, delayed webhook, ...). */
export const syncRegistrationPayment = onCall({ secrets: [KEY_SECRET] }, async (req) => {
  const uid = requireUid(req.auth);
  const snap = await db.collection('registrationPayments').where('uid', '==', uid).get();
  const orders = snap.docs.map((d) => ({ id: d.id, ...(d.data() as { status: string; createdAt?: { toMillis(): number } }) }))
    .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)).slice(0, 5);
  if (orders.some((o) => o.status === 'verified')) return { status: 'verified' };
  const c = creds();
  let best: 'none' | 'pending' | 'failed' = 'none';
  for (const o of orders) {
    const { items } = await fetchOrderPayments(c, o.id);
    const ranked = [...items].sort((a, b) => Number(b.status === 'captured') - Number(a.status === 'captured'));
    for (const p of ranked) {
      const r = await finalizePayment(db, o.id, await settle(c, p), 'sync');
      if (r.result === 'verified') return { status: 'verified' };
      if (r.result === 'pending') best = 'pending';
      else if (best === 'none') best = 'failed';
    }
  }
  return { status: best };
});

/** 4) Razorpay webhook: signature-verified, idempotent. Configure events: payment.captured, payment.failed, order.paid. */
export const razorpayWebhook = onRequest({ secrets: [KEY_SECRET, WEBHOOK_SECRET] }, async (req, res) => {
  if (req.method !== 'POST') { res.status(405).send('Method not allowed'); return; }
  const signature = req.header('x-razorpay-signature');
  const eventId = req.header('x-razorpay-event-id');
  if (!signature || !req.rawBody || !verifyWebhookSignature(req.rawBody, signature, WEBHOOK_SECRET.value())) {
    res.status(400).send('Invalid signature');
    return;
  }
  try {
    const evRef = eventId ? db.doc(`webhookEvents/${eventId}`) : null;
    if (evRef && (await evRef.get()).exists) { res.status(200).send('Duplicate ignored'); return; }

    const body = req.body as { event?: string; payload?: { payment?: { entity?: RzpPayment } } };
    const entity = body.payload?.payment?.entity;
    const handled = ['payment.captured', 'payment.authorized', 'payment.failed', 'order.paid'];
    if (entity?.order_id && body.event && handled.includes(body.event)) {
      const orderId = entity.order_id;
      if ((await db.doc(`registrationPayments/${orderId}`).get()).exists) {
        const c = creds();
        // Re-read from Razorpay so we act on their record, not only on the webhook body.
        const fresh = await settle(c, await fetchPayment(c, entity.id));
        await finalizePayment(db, orderId, fresh, 'webhook');
      }
    }
    if (evRef) await evRef.set({ event: body.event ?? null, receivedAt: FieldValue.serverTimestamp() });
    res.status(200).send('OK');
  } catch (e) {
    console.error('webhook error', e instanceof Error ? e.message : e);
    res.status(500).send('Retry'); // Razorpay will retry
  }
});

/** Public listing: written ONLY here, ONLY for active + payment-verified purohits, and never with email/phone. */
export const syncPublicPurohit = onDocumentWritten('purohits/{uid}', async (event) => {
  const uid = event.params.uid;
  const ref = db.doc(`publicPurohits/${uid}`);
  const after = event.data?.after;
  const d = after?.exists ? (after.data() as Record<string, unknown>) : null;
  if (!d || d.accountStatus !== 'active' || d.paymentStatus !== 'verified') {
    await ref.delete().catch(() => undefined);
    return;
  }
  await ref.set({
    name: d.name, city: d.city, serviceLocations: d.serviceLocations, languages: d.languages,
    experienceYears: d.experienceYears, serviceIds: d.serviceIds, bio: d.bio, pricing: d.pricing,
    isVerified: false, // reserved for future identity verification; the ₹1 fee is not identity verification
    createdAt: d.paymentVerifiedAt ?? FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
});

/**
 * Admin console: activate or deactivate (suspend) a purohit. Only callers with the `admin` custom claim may use it
 * (set with functions/scripts/set-admin.mjs). The existing syncPublicPurohit trigger then adds/removes the public listing.
 */
export const adminSetPurohitStatus = onCall(async (req) => {
  if (req.auth?.token.admin !== true) throw new HttpsError('permission-denied', 'Admin access required.');
  const { uid, status } = (req.data ?? {}) as { uid?: unknown; status?: unknown };
  if (typeof uid !== 'string' || !uid || (status !== 'active' && status !== 'suspended')) throw new HttpsError('invalid-argument', 'Provide a purohit uid and a status of active or suspended.');

  const ref = db.doc(`purohits/${uid}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'Purohit not found.');
    const d = snap.data() as { paymentStatus: string; accountStatus: string };
    if (status === 'active' && d.paymentStatus !== 'verified') throw new HttpsError('failed-precondition', 'The ₹1 registration payment is not verified yet, so this purohit cannot be activated.');
    tx.update(ref, { accountStatus: status, statusChangedAt: FieldValue.serverTimestamp(), statusChangedBy: req.auth?.uid ?? null, updatedAt: FieldValue.serverTimestamp() });
    tx.set(db.collection('adminAudit').doc(), { action: 'setPurohitStatus', purohitId: uid, from: d.accountStatus, to: status, by: req.auth?.uid ?? null, at: FieldValue.serverTimestamp() });
  });
  return { ok: true, status };
});
