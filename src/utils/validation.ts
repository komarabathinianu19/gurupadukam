export const validateName = (v: string) => (v.trim().length >= 2 && v.trim().length <= 80 ? null : 'Enter your full name');

/** Normalises Indian mobile numbers to +91XXXXXXXXXX, or returns null if invalid. */
export function normalizePhone(v: string): string | null {
  const digits = v.replace(/[\s-]/g, '').replace(/^\+?91/, '').replace(/^0/, '');
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}
export const validatePhone = (v: string) => (normalizePhone(v) ? null : 'Enter a valid 10-digit Indian mobile number');

export const validateRequired = (label: string) => (v: string) => (v.trim() ? null : `${label} is required`);
export const validateExperience = (v: string) => {
  const n = Number(v);
  return v.trim() !== '' && Number.isInteger(n) && n >= 0 && n <= 70 ? null : 'Enter years between 0 and 70';
};
export const validateBio = (v: string) => (v.trim().length >= 20 && v.trim().length <= 600 ? null : 'Write 20–600 characters');
export const validatePrice = (v: string) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 100 && n <= 500000 ? null : '₹100 – ₹5,00,000';
};

export const splitList = (v: string) => Array.from(new Set(v.split(',').map((s) => s.trim()).filter(Boolean)));

export const OTP_LENGTH = 6;
export const validateOtp = (v: string) => (new RegExp(`^\\d{${OTP_LENGTH}}$`).test(v) ? null : `Enter the ${OTP_LENGTH}-digit OTP`);
