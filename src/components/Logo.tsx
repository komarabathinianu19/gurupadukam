import { Image } from 'expo-image';

const source = require('../../assets/images/logo-emblem.png');

/** Renders the existing Gurupadukam logo (unaltered artwork, circular transparent crop). */
export function Logo({ size }: { size: number }) {
  return (
    <Image
      source={source}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityLabel="Gurupadukam logo"
    />
  );
}
