import { StyleSheet, ScrollView, View, TouchableOpacity, TextInput } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';

export default function MessagesScreen() {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>Messages</ThemedText>
        <TouchableOpacity style={[styles.composeButton, { backgroundColor: `${colors.tint}20` }]}>
          <IconSymbol size={24} name="square.and.pencil" color={colors.tint} />
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <IconSymbol size={20} name="magnifyingglass" color={colors.textSecondary} />
        <TextInput 
          placeholder="Search conversations..."
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.text }]}
        />
      </ThemedView>

      <ScrollView style={styles.conversationsList}>
        <View style={styles.emptyState}>
          <IconSymbol size={80} name="message.fill" color={colors.tint} />
          <ThemedText type="subtitle" style={[styles.emptyTitle, { color: colors.text }]}>
            No Messages Yet
          </ThemedText>
          <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
            Start a conversation with sellers, buyers, or lenders on the marketplace
          </ThemedText>
        </View>

        {/* Example conversation items - these would be dynamic in production */}
        {/* <ConversationItem 
          name="John Doe"
          message="Is the book still available?"
          time="2m ago"
          unread={true}
        />
        <ConversationItem 
          name="Jane Smith"
          message="Great! When can we meet?"
          time="1h ago"
          unread={false}
        /> */}
      </ScrollView>
    </View>
  );
}

function ConversationItem({ 
  name, 
  message, 
  time, 
  unread 
}: { 
  name: string; 
  message: string; 
  time: string; 
  unread: boolean 
}) {
  const { colors } = useTheme();
  
  return (
    <TouchableOpacity style={[styles.conversationItem, { borderBottomColor: colors.border }]}>
      <View style={styles.avatarContainer}>
        <IconSymbol size={40} name="person.circle.fill" color={colors.tint} />
        {unread && <View style={[styles.unreadBadge, { backgroundColor: colors.alert }]} />}
      </View>
      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <ThemedText type="defaultSemiBold">{name}</ThemedText>
          <ThemedText style={[styles.timeText, { color: colors.textSecondary }]}>{time}</ThemedText>
        </View>
        <ThemedText 
          style={[styles.messagePreview, { color: colors.textSecondary }, unread && styles.unreadMessage]}
          numberOfLines={1}
        >
          {message}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 80,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: 'transparent',
  },
  title: {
    marginBottom: 0,
  },
  composeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  conversationsList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    marginTop: 16,
  },
  emptyText: {
    textAlign: 'center',
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
  },
  avatarContainer: {
    position: 'relative',
  },
  unreadBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  conversationContent: {
    flex: 1,
    gap: 4,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
  },
  messagePreview: {
    fontSize: 14,
  },
  unreadMessage: {
    opacity: 1,
    fontWeight: '600',
  },
});
