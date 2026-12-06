import React from 'react';
import Svg, {Path} from 'react-native-svg';

export type IconName =
  | 'martini'
  | 'bolt'
  | 'kitchen'
  | 'table'
  | 'phone'
  | 'arrow-right'
  | 'arrow-left'
  | 'home'
  | 'dining'
  | 'orders'
  | 'account'
  | 'plus'
  | 'minus'
  | 'alert'
  | 'check'
  | 'edit'
  | 'shield';

const PATHS: Record<IconName, string[]> = {
  martini: ['M4.5 4h15L12 12.5z', 'M12 12.5V20', 'M8 20.5h8'],
  bolt: ['M13 3 5 13.5h6L10 21l8-10.5h-6z'],
  kitchen: [
    'M4 12h16v1.5a5.5 5.5 0 0 1-5.5 5.5h-5A5.5 5.5 0 0 1 4 13.5z',
    'M8 4.5c0 1.6 1.2 1.6 1.2 3.2',
    'M12 3.5c0 1.6 1.2 1.6 1.2 3.2',
    'M16 4.5c0 1.6 1.2 1.6 1.2 3.2',
  ],
  table: ['M7 4h10v8H7z', 'M5 12h14', 'M7.5 12v8', 'M16.5 12v8'],
  phone: [
    'M8.5 3h7A1.5 1.5 0 0 1 17 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3z',
    'M11 18h2',
  ],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  'arrow-left': ['M19 12H5', 'M11 6l-6 6 6 6'],
  home: ['M4 11.5 12 4.5l8 7', 'M6 10.5V20h12v-9.5'],
  dining: ['M6 3v8', 'M4 3v5a2 2 0 0 0 4 0V3', 'M6 11v10', 'M17 3c-2.2 2-2.2 6.5 0 8.5V21'],
  orders: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6'],
  account: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4.5 21a7.5 7.5 0 0 1 15 0'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 8v5', 'M12 16.5v.01'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  shield: ['M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z', 'M9 12l2 2 4-4'],
};

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  testID?: string;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  color = '#000',
  strokeWidth = 1.8,
  testID,
}) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    testID={testID}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants">
    {PATHS[name].map(d => (
      <Path
        key={d}
        d={d}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}
  </Svg>
);
