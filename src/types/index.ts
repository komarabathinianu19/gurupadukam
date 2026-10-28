import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Self-service account roles. Privileged roles are never grantable from the client. */
export type UserRole = 'user' | 'purohit';

export interface Session {
  uid: string;
  role: UserRole;
  displayName: string | null;
}

export interface ServiceCategory {
  id: string;
  name: string;
  tagline: string;
  icon: IconName;
  keywords: string[];
}

/** users/{uid} - private to the owner. */
export interface UserProfile {
  role: 'user';
  name: string;
  /** Verified by OTP; always equals the Firebase login phone number. */
  phone: string;
}

/** Only the Cloud Functions backend may change these. */
export type AccountStatus = 'payment_required' | 'active' | 'suspended';
export type PaymentStatus = 'unpaid' | 'pending' | 'failed' | 'verified';

/** Fields a purohit edits themselves. */
export interface PurohitEditable {
  name: string;
  phone: string;
  city: string;
  serviceLocations: string[];
  languages: string[];
  experienceYears: number;
  serviceIds: string[];
  bio: string;
  /** Starting price in INR per service id. */
  pricing: Record<string, number>;
}

/** purohits/{uid} - PRIVATE full profile (owner + backend only). Contains the verified phone number. */
export interface PurohitProfile extends PurohitEditable {
  role: 'purohit';
  accountStatus: AccountStatus;
  paymentStatus: PaymentStatus;
}

/** publicPurohits/{uid} - public listing written only by the backend. No phone number. */
export interface Purohit {
  id: string;
  name: string;
  city: string;
  serviceLocations: string[];
  languages: string[];
  experienceYears?: number;
  serviceIds: string[];
  bio: string;
  pricing: Record<string, number>;
  photoUrl?: string;
  /** Only present when genuine review data exists (none yet). */
  rating?: number;
  reviewCount?: number;
  /** Reserved for future identity verification. Not set by the ₹1 registration fee. */
  isVerified: boolean;
}

export type BookingStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  purohitId: string;
  serviceId: string;
  dateISO: string;
  status: BookingStatus;
  customerName?: string;
  purohitName?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
}

export type PaymentOutcome = 'verified' | 'pending' | 'failed';
