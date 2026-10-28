import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { FormField } from '@/components/FormField';
import { FormScreen } from '@/components/FormScreen';
import { Notice } from '@/components/Notice';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { friendlyError } from '@/services/authErrors';
import { updateUserProfile } from '@/services/profiles';
import { validateName } from '@/utils/validation';

export default function EditProfile() {
  const router = useRouter();
  const { firebaseUser, userProfile } = useAuth();
  const [name, setName] = useState(userProfile?.name ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    setSubmitted(true);
    setError(null);
    if (!firebaseUser || validateName(name)) return;
    setBusy(true);
    try { await updateUserProfile(firebaseUser.uid, { name }); Alert.alert('Saved', 'Your profile was updated.'); router.back(); }
    catch (e) { setError(friendlyError(e)); } finally { setBusy(false); }
  };
  return (
    <FormScreen>
      <Stack.Screen options={{ title: 'Edit profile' }} />
      <FormField label="Full name" value={name} onChangeText={setName} error={submitted ? validateName(name) : null} />
      <FormField label="Mobile number (verified)" value={userProfile?.phone ?? ''} editable={false} hint="Your login number cannot be changed here." />
      {error ? <Notice tone="error" text={error} /> : null}
      <PrimaryButton label="Save changes" onPress={save} loading={busy} />
    </FormScreen>
  );
}
