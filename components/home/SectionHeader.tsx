import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/contexts/ThemeContext';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

interface SectionHeaderProps {
  title: string | ReactNode;
  subtitle?: string;
  children?: ReactNode;
}

export function SectionHeader({ title, subtitle, children }: SectionHeaderProps) {
  const { colors } = useTheme();
  
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        {typeof title === 'string' ? (
          <ThemedText style={[styles.title, { color: colors.text }]}>{title}</ThemedText>
        ) : (
          <View style={styles.titleContainer}>
            {title}
          </View>
        )}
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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 13,
    opacity: 0.8,
    marginTop: 2,
  },
});

