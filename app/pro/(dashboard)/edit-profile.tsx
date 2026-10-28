import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { FormScreen } from '@/components/FormScreen';
import { Notice } from '@/components/Notice';
import { PurohitForm } from '@/components/PurohitForm';
import { useAuth } from '@/context/AuthContext';
import { updatePurohitProfile } from '@/services/profiles';

export default function EditProProfile() {
  const router = useRouter();
  const { firebaseUser, purohitProfile } = useAuth();
  if (!firebaseUser || !purohitProfile) return null;
  return (
    <FormScreen>
      <PurohitForm
        initial={purohitProfile}
        submitLabel="Save changes"
        header={<Notice text="Changes update your public listing automatically. Your mobile number stays private." />}
        onSubmit={async (p) => { await updatePurohitProfile(firebaseUser.uid, p); Alert.alert('Saved', 'Your profile was updated.'); router.back(); }}
      />
    </FormScreen>
  );
}
