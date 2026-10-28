import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Pattern, Rect } from 'react-native-svg';

/** Subtle lotus-inspired repeating motif drawn with simple vector shapes. */
export function PatternBackground({ color = '#C79A3B', opacity = 0.14 }: { color?: string; opacity?: number }) {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern id="lotus" width="64" height="64" patternUnits="userSpaceOnUse">
          <G stroke={color} strokeWidth="1" fill="none" opacity={opacity * 4}>
            <Circle cx="32" cy="32" r="3" />
            {[0, 45, 90, 135].map((a) => (
              <Ellipse key={a} cx="32" cy="32" rx="14" ry="5" rotation={a} origin="32, 32" />
            ))}
            <Circle cx="0" cy="0" r="2" />
            <Circle cx="64" cy="0" r="2" />
            <Circle cx="0" cy="64" r="2" />
            <Circle cx="64" cy="64" r="2" />
          </G>
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#lotus)" />
    </Svg>
  );
}
