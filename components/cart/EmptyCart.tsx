import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EmptyCartProps {
  onBrowse: () => void;
}

export function EmptyCart({ onBrowse }: EmptyCartProps) {
  const { colors, theme } = useTheme();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FF6B9D', '#FFC371']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.iconContainer}
      >
        <IconSymbol name="cart.fill" size={60} color="#FFFFFF" />
      </LinearGradient>
      <Text style={[styles.title, { color: colors.text }]}>Your cart is empty</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Start adding items to your cart!</Text>
      
      <TouchableOpacity style={styles.button} onPress={onBrowse}>
        <LinearGradient
          colors={theme === 'dark' ? [colors.tint, colors.accent] : ['#7B61FF', '#9C8BFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>Browse Market</Text>
          <IconSymbol name="chevron.right" size={18} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 120,
    paddingHorizontal: 32,
    gap: 16,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B9D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  button: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    marginTop: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});


//now, let's work with making the rest functional, like in profile section, it always shows 0 purchases, 0 listings etc even though i have listings and purchases. update them reaaltime. based on my purchases and listings. 2. In my listings tab, show the image of my listing and also when clicked , it has to take me to that particular listing in the market page. also add button to delete listing. 3. across the entire app, use the same purple color as on the home page/buy/lend page, make it uniform.throughout the app. 