import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { StyleSheet, View } from 'react-native';

interface TabBarIconProps {
  iconName: IconSymbolName;
  focused: boolean;
  color: string;
  isLargeScreen: boolean;
}

export function TabBarIcon({ iconName, color, isLargeScreen }: TabBarIconProps) {
  const size = isLargeScreen ? 24 : 22;

  return (
    <View style={styles.iconContainer}>
      <IconSymbol size={size} name={iconName} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
