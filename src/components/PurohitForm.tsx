import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CATEGORIES } from '@/constants/categories';
import { LANGUAGES } from '@/constants/languages';
import { colors, typography } from '@/theme';
import type { PurohitEditable } from '@/types';
import { normalizePhone, splitList, validateBio, validateExperience, validateName, validatePhone, validatePrice, validateRequired } from '@/utils/validation';
import { ChipSelect } from './ChipSelect';
import { FormField } from './FormField';
import { Notice } from './Notice';
import { PrimaryButton } from './PrimaryButton';

type Props = {
  initial?: PurohitEditable | null;
  /** Extra content rendered above the profile fields by the parent. */
  submitLabel: string;
  onSubmit: (p: PurohitEditable) => Promise<void>;
  header?: React.ReactNode;
  validateExtra?: () => boolean;
  /** Phone is the OTP-verified login number: shown read-only. */
  lockPhone?: boolean;
  /** Show the experience field empty instead of 0 for a brand-new profile. */
  blankExperience?: boolean;
};

/** Shared by purohit registration, registration completion and profile editing. */
export function PurohitForm({ initial, submitLabel, onSubmit, header, validateExtra, lockPhone = true, blankExperience }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [city, setCity] = useState(initial?.city ?? '');
  const [locations, setLocations] = useState(initial?.serviceLocations.join(', ') ?? '');
  const [languages, setLanguages] = useState<string[]>(initial?.languages ?? []);
  const [exp, setExp] = useState(initial && !blankExperience ? String(initial.experienceYears) : '');
  const [serviceIds, setServiceIds] = useState<string[]>(initial?.serviceIds ?? []);
  const [prices, setPrices] = useState<Record<string, string>>(
    Object.fromEntries(Object.entries(initial?.pricing ?? {}).map(([k, v]) => [k, String(v)])),
  );
  const [bio, setBio] = useState(initial?.bio ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errors = useMemo(() => {
    const priceErrors: Record<string, string | null> = {};
    serviceIds.forEach((id) => (priceErrors[id] = validatePrice(prices[id] ?? '')));
    return {
      name: validateName(name),
      phone: validatePhone(phone),
      city: validateRequired('City')(city),
      locations: splitList(locations).length ? null : 'Add at least one service location',
      languages: languages.length ? null : 'Select at least one language',
      exp: validateExperience(exp),
      services: serviceIds.length ? null : 'Select at least one service',
      bio: validateBio(bio),
      prices: priceErrors,
    };
  }, [name, phone, city, locations, languages, exp, serviceIds, bio, prices]);

  const valid = !errors.name && !errors.phone && !errors.city && !errors.locations && !errors.languages && !errors.exp && !errors.services && !errors.bio && Object.values(errors.prices).every((e) => !e);
  const show = <T,>(v: T) => (submitted ? v : null);

  const submit = async () => {
    setSubmitted(true);
    setError(null);
    const extraOk = validateExtra ? validateExtra() : true;
    if (!valid || !extraOk) return;
    setBusy(true);
    try {
      await onSubmit({
        name: name.trim(),
        phone: normalizePhone(phone) ?? phone,
        city: city.trim(),
        serviceLocations: splitList(locations),
        languages,
        experienceYears: Number(exp),
        serviceIds,
        bio: bio.trim(),
        pricing: Object.fromEntries(serviceIds.map((id) => [id, Number(prices[id])])),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 16 }}>
      {header}
      <FormField label="Full name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" error={show(errors.name)} />
      <FormField label="Mobile number (verified)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" editable={!lockPhone} error={show(errors.phone)} hint="Verified by OTP. Kept private; not shown publicly." />
      <FormField label="City" value={city} onChangeText={setCity} error={show(errors.city)} />
      <FormField label="Service locations" value={locations} onChangeText={setLocations} placeholder="e.g. Hyderabad, Secunderabad" error={show(errors.locations)} hint="Separate places with commas." />
      <ChipSelect label="Languages" options={LANGUAGES.map((l) => ({ id: l, label: l }))} selected={languages} onChange={setLanguages} error={show(errors.languages)} />
      <FormField label="Years of experience" value={exp} onChangeText={setExp} keyboardType="number-pad" error={show(errors.exp)} />
      <ChipSelect label="Services offered" options={CATEGORIES.map((c) => ({ id: c.id, label: c.name }))} selected={serviceIds} onChange={setServiceIds} error={show(errors.services)} />
      {serviceIds.length > 0 ? (
        <View style={{ gap: 12 }}>
          <Text style={typography.label}>Starting price per service (₹)</Text>
          {serviceIds.map((id) => (
            <FormField key={id} label={CATEGORIES.find((c) => c.id === id)?.name ?? id} value={prices[id] ?? ''} onChangeText={(t) => setPrices((p) => ({ ...p, [id]: t.replace(/[^0-9]/g, '') }))} keyboardType="number-pad" placeholder="e.g. 2100" error={show(errors.prices[id])} />
          ))}
        </View>
      ) : null}
      <FormField label="About you" value={bio} onChangeText={setBio} multiline maxLength={600} error={show(errors.bio)} hint={`${bio.trim().length}/600 – describe your experience and traditions you follow.`} />
      {error ? <Notice tone="error" text={error} /> : null}
      <PrimaryButton label={submitLabel} onPress={submit} loading={busy} />
      <Text style={[typography.caption, { color: colors.textSecondary }]}>Your mobile number is never shown on your public listing.</Text>
    </View>
  );
}
