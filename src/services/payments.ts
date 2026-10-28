import { httpsCallable } from '@react-native-firebase/functions';
import { getFns } from './firebase';
import type { PaymentOutcome } from '@/types';

export interface RegistrationOrder { orderId: string; keyId: string; amount: number; currency: string }
export interface CheckoutResult { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }

/** All payment truth lives on the backend. The app only starts an order and reports what checkout returned. */
export async function createRegistrationOrder(): Promise<RegistrationOrder> {
  const r = await httpsCallable<undefined, RegistrationOrder>(getFns(), 'createRegistrationOrder')();
  return r.data;
}
export async function verifyRegistrationPayment(c: CheckoutResult): Promise<{ status: PaymentOutcome; message?: string }> {
  const r = await httpsCallable<CheckoutResult, { status: PaymentOutcome; message?: string }>(getFns(), 'verifyRegistrationPayment')(c);
  return r.data;
}
/** Re-checks Razorpay for any unfinished order (e.g. app closed right after paying). */
export async function syncRegistrationPayment(): Promise<{ status: PaymentOutcome | 'none' }> {
  const r = await httpsCallable<undefined, { status: PaymentOutcome | 'none' }>(getFns(), 'syncRegistrationPayment')();
  return r.data;
}
