import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';

interface TabBarIconProps {
  iconName: IconSymbolName;
  focused: boolean;
  color: string;
  isLargeScreen: boolean;
  isCart?: boolean;
}

export function TabBarIcon({ iconName, focused, color, isLargeScreen, isCart }: TabBarIconProps) {
  const { colors } = useTheme();

  // Large screen (tablet) layout
  if (isLargeScreen) {
    return (
      <View style={styles.largeTabWrapper}>
        {focused ? (
          <LinearGradient
            colors={[colors.tint, colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.largeTabIconActive}
          >
            <IconSymbol size={22} name={iconName} color="#FFFFFF" />
          </LinearGradient>
        ) : (
          <View style={styles.largeTabIconInactive}>
            <IconSymbol size={22} name={iconName} color={color} />
          </View>
        )}
      </View>
    );
  }

  // Mobile floating cart button
  if (isCart) {
    return (
      <View style={styles.centerButtonContainer}>
        {focused ? (
          <View style={[styles.circleBorder, { borderColor: colors.tint, backgroundColor: colors.background }]}> 
            <LinearGradient
              colors={[colors.tint, colors.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.floatingButton}
            >
              <View style={styles.floatingButtonInner}>
                <IconSymbol size={30} name={iconName} color="#FFFFFF" />
              </View>
            </LinearGradient>
          </View>
        ) : (
          <View style={[styles.circleBorder, { borderColor: colors.border, backgroundColor: colors.card }]}> 
            <View style={styles.floatingButtonInactive}>
              <IconSymbol size={28} name={iconName} color={colors.textSecondary} />
            </View>
          </View>
        )}
      </View>
    );
  }

  // Standard mobile icons
  return (
    <View style={styles.iconContainer}>
      {focused ? (
        <LinearGradient
          colors={[colors.tint, colors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBackground}
        >
          <IconSymbol size={26} name={iconName} color="#FFFFFF" />
        </LinearGradient>
      ) : (
        <View style={styles.inactiveIconContainer}>
          <IconSymbol size={24} name={iconName} color={color} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  largeTabWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  largeTabIconActive: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  largeTabIconInactive: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  inactiveIconContainer: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  gradientBackground: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
  },
  circleBorder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  floatingButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  floatingButtonInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingButtonInactive: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
