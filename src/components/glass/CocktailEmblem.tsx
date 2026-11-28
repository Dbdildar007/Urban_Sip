import React from 'react';
import Svg, {Circle, Defs, LinearGradient, Path, Stop} from 'react-native-svg';

/** Coupe glass with orange cocktail + teal stem, as in the splash reference. */
export const CocktailEmblem: React.FC<{size?: number}> = ({size = 64}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityElementsHidden>
    <Defs>
      <LinearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#FFB070" />
        <Stop offset="1" stopColor="#F26A1B" />
      </LinearGradient>
    </Defs>
    <Path d="M14 22h36" stroke="#CFF6EE" strokeWidth={2.4} strokeLinecap="round" />
    <Path d="M16 24c1 9 7 15 16 15s15-6 16-15z" fill="url(#liquid)" />
    <Path d="M16 24c1 9 7 15 16 15s15-6 16-15" stroke="#7FE7D4" strokeWidth={2} fill="none" />
    <Circle cx={26} cy={29} r={1.4} fill="#FFE9D2" />
    <Circle cx={31} cy={27} r={1.8} fill="#FFE9D2" />
    <Circle cx={30} cy={32} r={1.1} fill="#FFE9D2" />
    <Path d="M32 39v12" stroke="#5FD6C2" strokeWidth={2.6} strokeLinecap="round" />
    <Path
      d="M24 53c2-2 14-2 16 0"
      stroke="#5FD6C2"
      strokeWidth={3}
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);
