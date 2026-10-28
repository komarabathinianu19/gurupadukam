import { createHmac, timingSafeEqual } from 'node:crypto';

export const REGISTRATION_AMOUNT_PAISE = 100; // ₹1
export const CURRENCY = 'INR';

export interface RzpPayment {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: string; // created | authorized | captured | refunded | failed
  error_description?: string | null;
}

export type Evaluation = { result: 'verified' | 'pending' | 'failed'; reason?: string };

const hmacHex = (secret: string, data: string | Buffer) => createHmac('sha256', secret).update(data).digest('hex');

function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a, 'utf8');
  const y = Buffer.from(b, 'utf8');
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Razorpay Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, keySecret: string): boolean {
  return safeEqualHex(hmacHex(keySecret, `${orderId}|${paymentId}`), signature);
}

/** Webhook signature: HMAC_SHA256(raw request body, webhook_secret). */
export function verifyWebhookSignature(rawBody: string | Buffer, signature: string, webhookSecret: string): boolean {
  return safeEqualHex(hmacHex(webhookSecret, rawBody), signature);
}

/** Decides what a Razorpay payment object means for a ₹1 registration. Never trusts the client. */
export function evaluatePayment(p: RzpPayment, expectedOrderId: string): Evaluation {
  if (p.order_id !== expectedOrderId) return { result: 'failed', reason: 'Payment does not belong to this order' };
  if (p.amount !== REGISTRATION_AMOUNT_PAISE) return { result: 'failed', reason: 'Unexpected payment amount' };
  if (p.currency !== CURRENCY) return { result: 'failed', reason: 'Unexpected currency' };
  switch (p.status) {
    case 'captured': return { result: 'verified' };
    case 'created':
    case 'authorized': return { result: 'pending', reason: 'Payment is awaiting capture' };
    case 'failed': return { result: 'failed', reason: p.error_description ?? 'Payment failed' };
    case 'refunded': return { result: 'failed', reason: 'Payment was refunded' };
    default: return { result: 'pending', reason: `Payment status: ${p.status}` };
  }
}

export interface RzpCreds { keyId: string; keySecret: string }

async function call<T>(c: RzpCreds, method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${c.keyId}:${c.keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: { description?: string } };
  if (!res.ok) throw new Error(`Razorpay ${res.status}: ${json.error?.description ?? 'request failed'}`);
  return json;
}

export const createOrder = (c: RzpCreds, uid: string) =>
  call<{ id: string; amount: number; currency: string }>(c, 'POST', '/orders', {
    amount: REGISTRATION_AMOUNT_PAISE,
    currency: CURRENCY,
    receipt: `reg_${Date.now()}`,
    notes: { uid, purpose: 'purohit_registration' },
  });
export const fetchPayment = (c: RzpCreds, id: string) => call<RzpPayment>(c, 'GET', `/payments/${encodeURIComponent(id)}`);
export const fetchOrderPayments = (c: RzpCreds, orderId: string) =>
  call<{ items: RzpPayment[] }>(c, 'GET', `/orders/${encodeURIComponent(orderId)}/payments`);
export const capturePayment = (c: RzpCreds, id: string) =>
  call<RzpPayment>(c, 'POST', `/payments/${encodeURIComponent(id)}/capture`, { amount: REGISTRATION_AMOUNT_PAISE, currency: CURRENCY });
