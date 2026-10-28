import { Stack } from 'expo-router';
import { FormScreen } from '@/components/FormScreen';
import { SettingsPanel } from '@/components/SettingsPanel';

export default function Settings() {
  return (<FormScreen><Stack.Screen options={{ title: 'Settings' }} /><SettingsPanel /></FormScreen>);
}
