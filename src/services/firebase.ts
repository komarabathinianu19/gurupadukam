import { getApp } from '@react-native-firebase/app';
import { getAuth, type User } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';
import { getFunctions } from '@react-native-firebase/functions';
import { functionsRegion } from './config';

/** Native Firebase SDKs: auth sessions persist automatically and Android can auto-read OTP SMS. */
export const getFirebaseAuth = () => getAuth(getApp());
export const getDb = () => getFirestore(getApp());
export const getFns = () => getFunctions(getApp(), functionsRegion);

export type FirebaseUser = User;
