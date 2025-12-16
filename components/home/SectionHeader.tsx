import { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/contexts/ThemeContext';

export function SectionHeader({ title, subtitle, children }: PropsWithChildren<{ title: string; subtitle?: string }>) {
  const { colors } = useTheme();
  
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <ThemedText style={[styles.title, { color: colors.text }]}>{title}</ThemedText>
        {subtitle ? <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</ThemedText> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
});




