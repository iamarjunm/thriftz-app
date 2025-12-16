import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/contexts/ThemeContext';

export function ReferralBlock() {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.referral, { backgroundColor: colors.card }]}>
      <View style={{ flex: 1 }}>
        <ThemedText type="subtitle" style={{ color: colors.text }}>Invite friends & earn Thriftz Credits 💰</ThemedText>
        <ThemedText style={[styles.subtle, { color: colors.textSecondary }]}>Share your link and climb referral levels</ThemedText>
      </View>
      <TouchableOpacity style={[styles.inviteBtn, { backgroundColor: colors.background, borderColor: colors.tint }]}>
        <ThemedText style={[styles.inviteBtnText, { color: colors.tint }]}>Share Invite Link</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  referral: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
  },
  inviteBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  inviteBtnText: {
    fontWeight: '700',
  },
  subtle: {
    // color set dynamically
  },
});




