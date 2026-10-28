import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/Logo';
import { Notice } from '@/components/Notice';
import { PrimaryButton } from '@/components/PrimaryButton';
import { RazorpayCheckout } from '@/components/RazorpayCheckout';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/auth';
import { friendlyError } from '@/services/authErrors';
import { createRegistrationOrder, syncRegistrationPayment, verifyRegistrationPayment, type CheckoutResult, type RegistrationOrder } from '@/services/payments';
import { colors, radius, spacing, typography } from '@/theme';
import type { PaymentOutcome } from '@/types';

type Msg = { tone: 'info' | 'error' | 'success'; text: string };

export default function PaymentScreen() {
  const { firebaseUser, purohitProfile } = useAuth();
  const [order, setOrder] = useState<RegistrationOrder | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg | null>(null);
  const autoSynced = useRef(false);
  const status = purohitProfile?.paymentStatus ?? 'unpaid';

  const prefill = useMemo(() => ({ name: purohitProfile?.name ?? '', email: '', contact: purohitProfile?.phone ?? '' }), [purohitProfile, firebaseUser]);

  const report = (o: PaymentOutcome | 'none', serverMsg?: string) => {
    if (o === 'verified') setMsg({ tone: 'success', text: 'Payment verified. Activating your account…' });
    else if (o === 'pending') setMsg({ tone: 'info', text: serverMsg ?? 'Your payment is still being verified. This can take a few minutes. Tap “Check payment status” shortly.' });
    else if (o === 'failed') setMsg({ tone: 'error', text: serverMsg ?? 'The payment did not complete. No account activation happened. You can retry.' });
    else setMsg({ tone: 'info', text: 'No completed payment was found yet.' });
  };

  const checkStatus = useCallback(async () => {
    setBusy(true);
    try { report((await syncRegistrationPayment()).status); } catch (e) { setMsg({ tone: 'error', text: friendlyError(e) }); } finally { setBusy(false); }
  }, []);

  // If the app was closed mid-payment, reconcile once on arrival.
  useEffect(() => {
    if (status === 'pending' && !autoSynced.current) { autoSynced.current = true; checkStatus(); }
  }, [status, checkStatus]);

  const start = async () => {
    setMsg(null);
    setBusy(true);
    try { setOrder(await createRegistrationOrder()); setOpen(true); }
    catch (e) { setMsg({ tone: 'error', text: friendlyError(e) }); }
    finally { setBusy(false); }
  };

  const onSuccess = async (r: CheckoutResult) => {
    setOpen(false);
    setBusy(true);
    setMsg({ tone: 'info', text: 'Verifying your payment securely…' });
    try { const v = await verifyRegistrationPayment(r); report(v.status, v.message); }
    catch (e) { setMsg({ tone: 'info', text: `We could not confirm the payment yet (${friendlyError(e)}). Your money is safe; tap “Check payment status”.` }); }
    finally { setBusy(false); }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          <Logo size={88} />
          <Text style={typography.title}>Activate your purohit account</Text>
        </View>
        <View style={styles.card}>
          <Text style={typography.label}>Registration fee</Text>
          <Text style={styles.amount}>₹1</Text>
          <Text style={typography.subtitle}>One-time fee. Your account and public listing activate automatically as soon as our server verifies the payment with Razorpay.</Text>
          <Text style={typography.caption}>Status: {status === 'unpaid' ? 'Payment required' : status === 'pending' ? 'Verification pending' : status === 'failed' ? 'Payment failed' : 'Verified'}</Text>
        </View>
        {status === 'pending' ? <Notice text="We are waiting for payment confirmation. Do not pay again unless the status below says it failed." /> : null}
        {status === 'failed' ? <Notice tone="error" text="Your last payment attempt failed. You can retry." /> : null}
        {msg ? <Notice tone={msg.tone} text={msg.text} /> : null}
        <PrimaryButton label={status === 'failed' ? 'Retry payment of ₹1' : status === 'pending' ? 'Pay ₹1 again' : 'Pay ₹1 to activate'} onPress={start} loading={busy} variant={status === 'pending' ? 'outline' : 'primary'} />
        <PrimaryButton label="Check payment status" variant="outline" onPress={checkStatus} loading={busy} />
        <PrimaryButton label="Log out" variant="outline" onPress={() => { signOut().catch(() => undefined); }} />
      </ScrollView>
      <RazorpayCheckout
        visible={open}
        order={order}
        prefill={prefill}
        onSuccess={onSuccess}
        onFailure={(reason) => { setOpen(false); setMsg({ tone: 'error', text: `${reason}. You can try again.` }); }}
        onClose={() => { setOpen(false); setMsg({ tone: 'info', text: 'Checkout closed. If you completed a payment, tap “Check payment status”.' }); }}
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  amount: { fontSize: 40, fontWeight: '800', color: colors.maroon },
});
