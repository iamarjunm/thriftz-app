import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { useUserCollege } from '@/hooks/useUserCollege';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function LeaderboardWidget() {
    const { college } = useUserCollege();
    const { collegeLeaderboard, loading } = useLeaderboard(college?._id);
    const { colors } = useTheme();
    const router = useRouter();

    if (loading || !collegeLeaderboard || collegeLeaderboard.length === 0) {
        return null; // Keep it clean if no data
    }

    // Slice top 3 for the widget
    const topSellers = collegeLeaderboard.slice(0, 3);

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/leaderboard' as any)}
            style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
            <View style={styles.header}>
                <View style={styles.titleRow}>
                    <IconSymbol name="sparkles" size={20} color={colors.tint} />
                    <Text style={[styles.title, { color: colors.text }]}>Most Active Sellers</Text>
                </View>
                <IconSymbol name="chevron.right" size={18} color={colors.textSecondary} />
            </View>

            <View style={styles.list}>
                {topSellers.map((seller, index) => (
                    <View key={seller.sellerId} style={styles.row}>
                        <View style={styles.rankBadge}>
                            <Text style={[styles.rankText, { color: index === 0 ? colors.tint : colors.textSecondary }]}>
                                #{index + 1}
                            </Text>
                        </View>
                        <Text style={[styles.nameText, { color: colors.text }]} numberOfLines={1}>
                            {seller.fullName}
                        </Text>
                        <View style={styles.scoreBadge}>
                            <Text style={[styles.scoreText, { color: colors.tint }]}>{seller.listingsThisWeek} listings</Text>
                        </View>
                    </View>
                ))}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 16,
        marginTop: 8,
        marginBottom: 16,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
    },
    list: {
        gap: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    rankBadge: {
        width: 32,
    },
    rankText: {
        fontSize: 14,
        fontWeight: '700',
    },
    nameText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        marginRight: 8,
    },
    scoreBadge: {
        backgroundColor: 'rgba(124, 58, 237, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    scoreText: {
        fontSize: 12,
        fontWeight: '600',
    },
});
