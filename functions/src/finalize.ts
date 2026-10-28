import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import { evaluatePayment, REGISTRATION_AMOUNT_PAISE, CURRENCY, type Evaluation, type RzpPayment } from './razorpay';

export type FinalizeResult = Evaluation & { alreadyVerified?: boolean };

/**
 * Applies a Razorpay payment to a registration order inside ONE transaction. Idempotent: replays, duplicate
 * webhooks and client+webhook races all converge on the same result and never double-activate.
 * Only this function (running with admin privileges) can set paymentStatus/accountStatus.
 */
export async function finalizePayment(
  db: Firestore,
  orderId: string,
  payment: RzpPayment,
  source: 'client_verify' | 'webhook' | 'sync',
): Promise<FinalizeResult> {
  const regRef = db.doc(`registrationPayments/${orderId}`);
  return db.runTransaction(async (tx) => {
    const reg = await tx.get(regRef);
    if (!reg.exists) throw new Error('Unknown registration order');
    const regData = reg.data() as { uid: string; status: string };
    const purRef = db.doc(`purohits/${regData.uid}`);
    const pur = await tx.get(purRef);
    if (!pur.exists) throw new Error('Purohit profile not found');
    const purData = pur.data() as { paymentStatus: string; accountStatus: string };

    if (regData.status === 'verified' || purData.paymentStatus === 'verified') {
      return { result: 'verified', alreadyVerified: true } as FinalizeResult;
    }

    const ev = evaluatePayment(payment, orderId);
    const now = FieldValue.serverTimestamp();

    if (ev.result === 'verified') {
      tx.update(regRef, {
        status: 'verified',
        razorpayPaymentId: payment.id,
        amount: REGISTRATION_AMOUNT_PAISE,
        currency: CURRENCY,
        verifiedAt: now,
        verifiedVia: source,
        updatedAt: now,
      });
      tx.update(purRef, {
        paymentStatus: 'verified',
        // A suspended account must never be re-activated by paying.
        accountStatus: purData.accountStatus === 'suspended' ? 'suspended' : 'active',
        registrationPaymentId: payment.id,
        paymentVerifiedAt: now,
        updatedAt: now,
      });
    } else {
      tx.update(regRef, { status: ev.result, lastReason: ev.reason ?? null, lastPaymentId: payment.id, updatedAt: now });
      tx.update(purRef, { paymentStatus: ev.result, updatedAt: now });
    }
    return ev as FinalizeResult;
  });
}
