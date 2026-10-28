import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { finishPhoneAuth, sendOtp, signOut, watchAuth, type OtpSession } from '@/services/auth';
import { friendlyError } from '@/services/authErrors';
import { colors, fonts, radius, shadow, spacing, typography } from '@/theme';
import type { FirebaseUser } from '@/services/firebase';
import type { UserRole } from '@/types';
import { OTP_LENGTH, validateName, validateOtp, validatePhone } from '@/utils/validation';
import { FormField } from './FormField';
import { Notice } from './Notice';
import { OtpInput } from './OtpInput';
import { PrimaryButton } from './PrimaryButton';

const RESEND_SECONDS = 30;

/** One card for everything: Devotee | Purohit, Log in | Create account, mobile number + OTP (auto-read on Android). */
export function PhoneAuthCard() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>('user');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const session = useRef<OtpSession | null>(null);
  const handled = useRef(false); // finish exactly once per OTP attempt (manual entry OR Android auto-read)
  const latest = useRef({ role, mode, name });
  latest.current = { role, mode, name };

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const reset = useCallback(() => {
    session.current = null;
    handled.current = false;
    setStep('details');
    setOtp('');
    setError(null);
    setInfo(null);
    setSubmitted(false);
  }, []);

  const finish = useCallback(
    async (user: FirebaseUser, isNewUser: boolean) => {
      if (handled.current) return;
      handled.current = true;
      setBusy(true);
      setError(null);
      try {
        const { role: r, mode: m, name: n } = latest.current;
        const res = await finishPhoneAuth({ mode: m, role: r, name: n, user, isNewUser });
        if (res.kind === 'rejected') {
          reset();
          setError(res.message);
        } else if (res.kind === 'needs-purohit-details') {
          router.replace({ pathname: '/complete-registration', params: { kind: 'purohit', name: n.trim() } });
        } else if (res.kind === 'resume-registration') {
          router.replace('/complete-registration');
        }
        // signed-in / created-user: the auth layout redirects by role as soon as the profile loads.
      } catch (e) {
        handled.current = false;
        await signOut().catch(() => undefined);
        reset();
        setError(friendlyError(e));
      } finally {
        setBusy(false);
      }
    },
    [reset, router],
  );

  // Android auto-read: Firebase signs the user in by itself when it detects the SMS, so react to that.
  useEffect(() => {
    if (step !== 'otp') return;
    return watchAuth((u) => {
      if (u && !handled.current) {
        // A brand-new phone user has identical creation and last-sign-in times.
        void finish(u, u.metadata.creationTime === u.metadata.lastSignInTime);
      }
    });
  }, [step, finish]);

  // Someone already signed in with an unfinished profile should not be stuck on this card.
  useEffect(() => {
    handled.current = false;
  }, [role, mode]);

  const detailsError = (): string | null => (mode === 'register' ? validateName(name) : null) ?? validatePhone(phone);

  const send = async (isResend = false) => {
    setSubmitted(true);
    setError(null);
    setInfo(null);
    if (detailsError()) return;
    setBusy(true);
    try {
      handled.current = false;
      session.current = await sendOtp(phone);
      setOtp('');
      setStep('otp');
      setCooldown(RESEND_SECONDS);
      setInfo(isResend ? 'A new OTP has been sent.' : 'OTP sent. It will be filled in automatically when the SMS arrives.');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (code: string) => {
    if (busy || handled.current) return;
    setError(null);
    if (validateOtp(code) || !session.current) return setError(`Enter the ${OTP_LENGTH}-digit OTP`);
    setBusy(true);
    try {
      const { user, isNewUser } = await session.current.confirm(code);
      setBusy(false);
      await finish(user, isNewUser);
    } catch (e) {
      setBusy(false);
      if (!handled.current) setError(friendlyError(e));
    }
  };

  const heading = mode === 'login' ? 'Welcome back' : 'Create your account';
  const sub = role === 'user' ? 'Find and book purohits for your ceremonies.' : 'Join Gurupadukam and receive bookings. A one-time ₹1 registration fee applies.';

  return (
    <View style={styles.card}>
      <View style={styles.segment} accessibilityRole="tablist">
        {([['user', 'Devotee'], ['purohit', 'Purohit']] as const).map(([r, label]) => (
          <Pressable key={r} accessibilityRole="tab" accessibilityState={{ selected: role === r }} onPress={() => { if (role !== r) { setRole(r); reset(); } }} style={[styles.segBtn, role === r && styles.segOn]}>
            <Text style={[styles.segText, role === r && styles.segTextOn]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ gap: 4 }}>
        <Text style={typography.title}>{heading}</Text>
        <Text style={typography.subtitle}>{sub}</Text>
      </View>

      {mode === 'register' ? (
        <FormField label="Full name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" editable={step === 'details'} error={submitted ? validateName(name) : null} />
      ) : null}
      <FormField label="Mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" maxLength={14} placeholder="10-digit mobile number" editable={step === 'details'} error={submitted ? validatePhone(phone) : null} />

      {step === 'otp' ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={typography.label}>Enter OTP sent to +91 {phone.replace(/\D/g, '').slice(-10)}</Text>
          <OtpInput value={otp} onChange={setOtp} onComplete={verify} error={!!error} autoFocus />
          {busy ? <View style={styles.reading}><ActivityIndicator color={colors.saffron} /><Text style={typography.caption}>Verifying…</Text></View> : null}
          <View style={styles.row}>
            <Pressable onPress={reset} accessibilityRole="button"><Text style={styles.link}>Change number</Text></Pressable>
            <Pressable onPress={() => send(true)} disabled={cooldown > 0 || busy} accessibilityRole="button"><Text style={[styles.link, (cooldown > 0 || busy) && { opacity: 0.45 }]}>{cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}</Text></Pressable>
          </View>
        </View>
      ) : null}

      {info && !error ? <Notice text={info} /> : null}
      {error ? <Notice tone="error" text={error} /> : null}

      {step === 'details' ? (
        <PrimaryButton label="Send OTP" onPress={() => send(false)} loading={busy} />
      ) : (
        <PrimaryButton label={mode === 'login' ? 'Verify & log in' : 'Verify & create account'} onPress={() => verify(otp)} loading={busy} disabled={otp.length !== OTP_LENGTH} />
      )}

      <Pressable onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); reset(); }} accessibilityRole="button" style={{ paddingVertical: 6 }}>
        <Text style={styles.switch}>
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <Text style={styles.link}>{mode === 'login' ? 'Create account' : 'Log in'}</Text>
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.lg, borderWidth: 1, borderColor: colors.border, ...shadow },
  segment: { flexDirection: 'row', backgroundColor: colors.saffronTint, borderRadius: radius.pill, padding: 4 },
  segBtn: { flex: 1, minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.saffron },
  segText: { fontFamily: fonts.heading, fontSize: 16, fontWeight: '700', color: colors.deepSaffron },
  segTextOn: { color: colors.white },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  reading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  link: { color: colors.deepSaffron, fontWeight: '700', fontSize: 14 },
  switch: { textAlign: 'center', color: colors.textSecondary, fontSize: 14 },
});
