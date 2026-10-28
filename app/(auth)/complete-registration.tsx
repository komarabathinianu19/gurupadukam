import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { FormField } from '@/components/FormField';
import { FormScreen } from '@/components/FormScreen';
import { Notice } from '@/components/Notice';
import { PrimaryButton } from '@/components/PrimaryButton';
import { PurohitForm } from '@/components/PurohitForm';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/auth';
import { friendlyError } from '@/services/authErrors';
import { createPurohitProfile, createUserProfile } from '@/services/profiles';
import { typography } from '@/theme';
import { validateName } from '@/utils/validation';

/** Signed in with a verified phone number but no profile yet (purohit step 2, or an interrupted registration). */
export default function CompleteRegistration() {
  const { firebaseUser } = useAuth();
  const params = useLocalSearchParams<{ kind?: string; name?: string }>();
  const [kind, setKind] = useState<'user' | 'purohit' | null>(params.kind === 'purohit' ? 'purohit' : params.kind === 'user' ? 'user' : null);
  const [name, setName] = useState(params.name ?? firebaseUser?.displayName ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!firebaseUser) return null;
  const phone = firebaseUser.phoneNumber ?? '';

  const saveUser = async () => {
    setSubmitted(true);
    setError(null);
    if (validateName(name)) return;
    setBusy(true);
    try { await createUserProfile(firebaseUser, { name }); } catch (e) { setError(friendlyError(e)); } finally { setBusy(false); }
  };

  return (
    <FormScreen>
      <Stack.Screen options={{ title: 'Complete registration', headerBackVisible: false }} />
      <Text style={typography.title}>{kind === 'purohit' ? 'Tell us about your services' : 'Finish setting up your account'}</Text>
      <Text style={typography.subtitle}>Mobile number {phone} is verified.{kind === null ? ' Your profile is not complete yet.' : ''}</Text>
      {kind === null ? (
        <>
          <PrimaryButton label="Continue as a devotee" onPress={() => setKind('user')} />
          <PrimaryButton label="Continue as a purohit" variant="outline" onPress={() => setKind('purohit')} />
        </>
      ) : null}
      {kind === 'user' ? (
        <>
          <FormField label="Full name" value={name} onChangeText={setName} error={submitted ? validateName(name) : null} />
          {error ? <Notice tone="error" text={error} /> : null}
          <PrimaryButton label="Save and continue" onPress={saveUser} loading={busy} />
        </>
      ) : null}
      {kind === 'purohit' ? (
        <PurohitForm initial={{ name, phone, city: '', serviceLocations: [], languages: [], experienceYears: 0, serviceIds: [], bio: '', pricing: {} }} lockPhone blankExperience submitLabel="Save & continue to payment" onSubmit={(p) => createPurohitProfile(firebaseUser, p)} />
      ) : null}
      <PrimaryButton label="Log out" variant="outline" onPress={() => { signOut().catch(() => undefined); }} />
    </FormScreen>
  );
}
