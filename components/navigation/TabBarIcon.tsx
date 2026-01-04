import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { StyleSheet, Text, View } from 'react-native';

interface TabBarIconProps {
  iconName: IconSymbolName;
  focused: boolean;
  color: string;
  isLargeScreen: boolean;
  badgeCount?: number;
}

export function TabBarIcon({ iconName, color, isLargeScreen, badgeCount }: TabBarIconProps) {
  const size = isLargeScreen ? 24 : 22;

  return (
    <View style={styles.iconContainer}>
      <IconSymbol size={size} name={iconName} color={color} />
      {!!badgeCount && badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeCount > 99 ? '99+' : String(badgeCount)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -16,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 12,
  },
});
