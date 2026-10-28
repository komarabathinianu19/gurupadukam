import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

/** Simple bundled vector illustration of a lit diya with marigolds (original artwork, no external image). */
export function DiyaIllustration({ size = 120 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="Illustration of a lit diya lamp">
      <Circle cx="60" cy="60" r="56" fill="#FFFFFF" opacity={0.08} />
      <Path d="M60 14 C74 34 76 48 60 62 C44 48 46 34 60 14 Z" fill="#F7B733" />
      <Path d="M60 30 C67 42 68 50 60 58 C52 50 53 42 60 30 Z" fill="#FFF3C4" />
      <Path d="M20 70 Q60 66 100 70 Q96 98 60 100 Q24 98 20 70 Z" fill="#C79A3B" />
      <Ellipse cx="60" cy="70" rx="40" ry="6" fill="#E3BC62" />
      <Circle cx="24" cy="98" r="8" fill="#E87920" />
      <Circle cx="38" cy="106" r="7" fill="#F7B733" />
      <Circle cx="96" cy="98" r="8" fill="#E87920" />
      <Circle cx="82" cy="106" r="7" fill="#F7B733" />
    </Svg>
  );
}
