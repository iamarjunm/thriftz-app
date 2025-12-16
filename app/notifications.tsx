import { StyleSheet, View, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

interface Notification {
  id: string;
  type: 'like' | 'message' | 'order' | 'offer' | 'system';
  title: string;
  message: string;
  time: string;
  read: boolean;
  avatar?: string;
  actionUrl?: string;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'like',
    title: 'Someone liked your product',
    message: 'Sarah Johnson added "Vintage Denim Jacket" to wishlist',
    time: '5 min ago',
    read: false,
  },
  {
    id: '2',
    type: 'message',
    title: 'New message',
    message: 'Mike: "Is this still available?"',
    time: '15 min ago',
    read: false,
    actionUrl: '/messages',
  },
  {
    id: '3',
    type: 'offer',
    title: 'Price drop alert!',
    message: 'Wireless Earbuds is now ₹899 (31% off)',
    time: '1 hour ago',
    read: false,
  },
  {
    id: '4',
    type: 'order',
    title: 'Order confirmed',
    message: 'Your order #12345 has been confirmed',
    time: '2 hours ago',
    read: true,
  },
  {
    id: '5',
    type: 'system',
    title: 'Welcome to Thriftz!',
    message: 'Start exploring amazing deals from students',
    time: '1 day ago',
    read: true,
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const { theme, colors } = useTheme();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications;

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'like': return 'heart.fill';
      case 'message': return 'message.fill';
      case 'order': return 'bag.fill';
      case 'offer': return 'tag.fill';
      case 'system': return 'bell.fill';
      default: return 'bell.fill';
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'like': return '#F472B6';
      case 'message': return '#7B61FF';
      case 'order': return '#10B981';
      case 'offer': return '#F59E0B';
      case 'system': return '#6B7280';
      default: return '#6B7280';
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme === 'dark' ? colors.background : '#F9FAFB' }]} edges={['top']}>
      {/* Header */}
      <LinearGradient
        colors={theme === 'dark' 
          ? [colors.tint, colors.accent] 
          : ['#7B61FF', '#8D72FF', '#9C8BFF']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <IconSymbol name="chevron.left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <ThemedText style={styles.headerTitle}>Notifications</ThemedText>
            <ThemedText style={styles.headerSubtitle}>
              {notifications.filter(n => !n.read).length} unread
            </ThemedText>
          </View>

          <TouchableOpacity 
            style={styles.markAllButton}
            onPress={markAllAsRead}
            activeOpacity={0.7}
          >
            <IconSymbol name="list.bullet" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}
            activeOpacity={0.7}
          >
            <ThemedText style={[styles.filterTabText, filter === 'all' && styles.filterTabTextActive]}>
              All ({notifications.length})
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'unread' && styles.filterTabActive]}
            onPress={() => setFilter('unread')}
            activeOpacity={0.7}
          >
            <ThemedText style={[styles.filterTabText, filter === 'unread' && styles.filterTabTextActive]}>
              Unread ({notifications.filter(n => !n.read).length})
            </ThemedText>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Notifications List */}
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <IconSymbol name="bell.fill" size={64} color={colors.textSecondary} />
            </View>
            <ThemedText style={[styles.emptyTitle, { color: colors.text }]}>No notifications</ThemedText>
            <ThemedText style={[styles.emptyMessage, { color: colors.textSecondary }]}>
              You're all caught up! Check back later.
            </ThemedText>
          </View>
        ) : (
          <View style={styles.notificationsList}>
            {filteredNotifications.map((notification) => (
              <TouchableOpacity
                key={notification.id}
                style={[
                  styles.notificationCard,
                  { 
                    backgroundColor: colors.card,
                    borderColor: !notification.read ? colors.tint : colors.border,
                  },
                  !notification.read && { backgroundColor: theme === 'dark' ? `${colors.tint}10` : '#FAFAFF' }
                ]}
                onPress={() => {
                  markAsRead(notification.id);
                  if (notification.actionUrl) {
                    router.push(notification.actionUrl as any);
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.notificationIcon,
                  { backgroundColor: `${getNotificationColor(notification.type)}15` }
                ]}>
                  <IconSymbol 
                    name={getNotificationIcon(notification.type) as any}
                    size={24} 
                    color={getNotificationColor(notification.type)} 
                  />
                </View>

                <View style={styles.notificationContent}>
                  <View style={styles.notificationHeader}>
                    <ThemedText style={[styles.notificationTitle, { color: colors.text }]}>
                      {notification.title}
                    </ThemedText>
                    {!notification.read && <View style={[styles.unreadDot, { backgroundColor: colors.tint }]} />}
                  </View>
                  <ThemedText style={[styles.notificationMessage, { color: colors.textSecondary }]}>
                    {notification.message}
                  </ThemedText>
                  <ThemedText style={[styles.notificationTime, { color: colors.textSecondary }]}>
                    {notification.time}
                  </ThemedText>
                </View>

                {notification.actionUrl && (
                  <IconSymbol name="chevron.right" size={18} color={colors.textSecondary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginTop: 2,
  },
  markAllButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 14,
    padding: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  filterTabTextActive: {
    color: '#7B61FF',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  notificationsList: {
    padding: 16,
    gap: 12,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 2,
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
    gap: 4,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notificationMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
  notificationTime: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 40,
  },
});
