import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { evaluatePayment, verifyCheckoutSignature, verifyWebhookSignature, type RzpPayment } from '../src/razorpay';

const sig = (secret: string, data: string) => createHmac('sha256', secret).update(data).digest('hex');
const pay = (o: Partial<RzpPayment> = {}): RzpPayment => ({ id: 'pay_1', order_id: 'order_1', amount: 100, currency: 'INR', status: 'captured', ...o });

test('checkout signature: valid, tampered, wrong secret, wrong length', () => {
  const good = sig('secret', 'order_1|pay_1');
  assert.equal(verifyCheckoutSignature('order_1', 'pay_1', good, 'secret'), true);
  assert.equal(verifyCheckoutSignature('order_1', 'pay_2', good, 'secret'), false);
  assert.equal(verifyCheckoutSignature('order_2', 'pay_1', good, 'secret'), false);
  assert.equal(verifyCheckoutSignature('order_1', 'pay_1', good, 'other'), false);
  assert.equal(verifyCheckoutSignature('order_1', 'pay_1', 'abc', 'secret'), false);
});

test('webhook signature uses raw body', () => {
  const body = '{"event":"payment.captured"}';
  const good = sig('whsec', body);
  assert.equal(verifyWebhookSignature(body, good, 'whsec'), true);
  assert.equal(verifyWebhookSignature(Buffer.from(body), good, 'whsec'), true);
  assert.equal(verifyWebhookSignature(body + ' ', good, 'whsec'), false);
  assert.equal(verifyWebhookSignature(body, good, 'nope'), false);
});

test('evaluatePayment: only a captured ₹1 INR payment for the same order verifies', () => {
  assert.equal(evaluatePayment(pay(), 'order_1').result, 'verified');
  assert.equal(evaluatePayment(pay({ amount: 101 }), 'order_1').result, 'failed');
  assert.equal(evaluatePayment(pay({ amount: 10000 }), 'order_1').result, 'failed');
  assert.equal(evaluatePayment(pay({ currency: 'USD' }), 'order_1').result, 'failed');
  assert.equal(evaluatePayment(pay({ order_id: 'order_x' }), 'order_1').result, 'failed');
  assert.equal(evaluatePayment(pay({ order_id: null }), 'order_1').result, 'failed');
  assert.equal(evaluatePayment(pay({ status: 'authorized' }), 'order_1').result, 'pending');
  assert.equal(evaluatePayment(pay({ status: 'created' }), 'order_1').result, 'pending');
  assert.equal(evaluatePayment(pay({ status: 'failed' }), 'order_1').result, 'failed');
  assert.equal(evaluatePayment(pay({ status: 'refunded' }), 'order_1').result, 'failed');
});
