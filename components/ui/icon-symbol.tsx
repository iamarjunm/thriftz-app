// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight } from 'expo-symbols';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.left': 'chevron-left',
  'chevron.right': 'chevron-right',
  'chevron.up': 'expand-less',
  'chevron.down': 'expand-more',
  'storefront.fill': 'storefront',
  'tag.fill': 'add',
  'message.fill': 'message',
  'person.fill': 'person',
  'cart.fill': 'shopping-cart',
  'checkmark': 'check',
  'checkmark.circle': 'check-circle',
  'arrow.left.arrow.right': 'swap-horiz',
  'book.fill': 'book',
  'bicycle': 'pedal-bike',
  'tshirt.fill': 'checkroom',
  'laptopcomputer': 'laptop',
  'sportscourt.fill': 'sports-basketball',
  'sparkles': 'stars',
  'star.fill': 'star',
  'person.circle.fill': 'account-circle',
  'magnifyingglass': 'search',
  'line.3.horizontal.decrease': 'tune',
  'square.and.pencil': 'edit',
  'bag.fill': 'shopping-bag',
  'list.bullet': 'list',
  'square.grid.2x2.fill': 'grid-view',
  'heart': 'favorite-border',
  'heart.fill': 'favorite',
  'bell.fill': 'notifications',
  'creditcard.fill': 'credit-card',
  'location.fill': 'location-on',
  'clock': 'schedule',
  'shield.fill': 'shield',
  'questionmark.circle.fill': 'help',
  'exclamationmark.bubble.fill': 'report-problem',
  'info.circle.fill': 'info',
  'arrow.right.square.fill': 'logout',
  'sun.max.fill': 'wb-sunny',
  'moon.fill': 'nightlight-round',
  'trash.fill': 'delete',
  'bolt.fill': 'flash-on',
  'flag.fill': 'flag',
  'nosign': 'block',
  'circle': 'radio-button-unchecked',
  'checkmark.circle.fill': 'check-circle',
  'xmark': 'close',
} as const;

export type IconSymbolName = keyof typeof MAPPING;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const iconName = MAPPING[name];
  if (!iconName) {
    console.warn(`Icon "${name}" not found in mapping`);
    return null;
  }

  return (
    <MaterialIcons
      color={color}
      size={size}
      name={iconName}
      style={style}
      suppressHighlighting
    />
  );
}
