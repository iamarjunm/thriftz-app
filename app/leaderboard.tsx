import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { LeaderboardEntry, useLeaderboard } from '@/hooks/useLeaderboard';
import { useUserCollege } from '@/hooks/useUserCollege';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LeaderboardScreen() {
    const { college } = useUserCollege();
    const { collegeLeaderboard, nationalLeaderboard, highestValueSeller, loading } = useLeaderboard(college?._id);
    const { colors, isDark } = useTheme();
    const router = useRouter();

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <IconSymbol name="chevron.left" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Leaderboard</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={colors.tint} />
                </View>
            </SafeAreaView>
        );
    }

    const renderSellerRow = (seller: LeaderboardEntry, index: number, isNational: boolean = false) => {
        const isTop3 = index < 3 && !isNational;
        const rankColor = index === 0 ? colors.tint : index === 1 ? '#9CA3AF' : index === 2 ? '#D97706' : colors.textSecondary;

        return (
            <View
                key={seller.sellerId}
                style={[
                    styles.row,
                    { backgroundColor: colors.card, borderColor: isTop3 ? rankColor : colors.border },
                    isTop3 && { borderWidth: 1.5 }
                ]}
            >
                <View style={styles.rankContainer}>
                    <Text style={[styles.rankText, { color: rankColor }]}>
                        #{index + 1}
                    </Text>
                </View>

                <View style={styles.avatarContainer}>
                    {seller.profileImageUri ? (
                        <Image source={{ uri: seller.profileImageUri }} style={styles.avatar} />
                    ) : (
                        <View style={[styles.avatarFallback, { backgroundColor: `${colors.tint}20` }]}>
                            <IconSymbol name="person.fill" size={20} color={colors.tint} />
                        </View>
                    )}
                </View>

                <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={[styles.nameText, { color: colors.text }]} numberOfLines={1}>
                        {seller.fullName}
                    </Text>
                    {seller.amountKeptInCirculation > 0 && (
                        <Text style={[styles.circulationText, { color: colors.textSecondary }]}>
                            ₹{seller.amountKeptInCirculation.toLocaleString('en-IN')} in circulation
                        </Text>
                    )}
                </View>

                <View style={[styles.scoreBadge, { backgroundColor: `${colors.tint}15` }]}>
                    <Text style={[styles.scoreText, { color: colors.tint }]}>
                        {seller.listingsThisWeek} listings
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <IconSymbol name="chevron.left" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Campus Leaderboard</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.celebratoryHeader}>
                    <Text style={styles.emojiRow}>🏆 🚀 ✨</Text>
                    <Text style={[styles.mainTitle, { color: colors.tint }]}>Top Sellers</Text>
                    {college && (
                        <Text style={[styles.collegeSubtitle, { color: colors.text }]}>
                            {college.name}
                        </Text>
                    )}
                    <Text style={[styles.infoSubtitle, { color: colors.textSecondary }]}>
                        Climb the ranks by listing items!
                    </Text>
                </View>

                {/* Campus Leaderboard */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <IconSymbol name="house.fill" size={20} color={colors.text} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Campus Top Sellers</Text>
                    </View>
                    <View style={styles.list}>
                        {collegeLeaderboard.length === 0 ? (
                            <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                    No activity at your campus yet. Be the first to list!
                                </Text>
                            </View>
                        ) : (
                            collegeLeaderboard.map((seller, index) => renderSellerRow(seller, index, false))
                        )}
                    </View>
                </View>

                {/* Highest Value Seller */}
                {highestValueSeller && (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <IconSymbol name="star.fill" size={20} color="#D97706" />
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Highest Value Contributor</Text>
                        </View>
                        <View style={[styles.highestValueCard, { backgroundColor: '#FFFBEB', borderColor: '#FCD34D' }]}>
                            <View style={styles.avatarContainer}>
                                {highestValueSeller.profileImageUri ? (
                                    <Image source={{ uri: highestValueSeller.profileImageUri }} style={[styles.avatar, { width: 50, height: 50, borderRadius: 25 }]} />
                                ) : (
                                    <View style={[styles.avatarFallback, { width: 50, height: 50, borderRadius: 25, backgroundColor: `#F59E0B20` }]}>
                                        <IconSymbol name="person.fill" size={24} color="#D97706" />
                                    </View>
                                )}
                            </View>
                            <View style={{ flex: 1, marginLeft: 16 }}>
                                <Text style={[styles.highestValueName, { color: '#92400E' }]} numberOfLines={1}>{highestValueSeller.fullName}</Text>
                                <Text style={[styles.highestValueAmount, { color: '#B45309' }]}>
                                    ₹{highestValueSeller.amountKeptInCirculation.toLocaleString('en-IN')} kept in circulation
                                </Text>
                            </View>
                            <IconSymbol name="sparkles" size={28} color="#F59E0B" />
                        </View>
                    </View>
                )}

                {/* National Leaderboard */}
                <View style={[styles.section, { marginTop: 16 }]}>
                    <View style={styles.sectionHeader}>
                        <IconSymbol name="location.fill" size={20} color={colors.tint} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>National Top Sellers</Text>
                    </View>
                    <View style={styles.list}>
                        {nationalLeaderboard.length === 0 ? (
                            <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                    No national activity yet.
                                </Text>
                            </View>
                        ) : (
                            nationalLeaderboard.map((seller, index) => renderSellerRow(seller, index, true))
                        )}
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        padding: 16,
        gap: 24,
    },
    celebratoryHeader: {
        alignItems: 'center',
        gap: 8,
        paddingVertical: 20,
        backgroundColor: 'rgba(124, 58, 237, 0.05)',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(124, 58, 237, 0.1)',
    },
    emojiRow: {
        fontSize: 32,
        marginBottom: 4,
    },
    mainTitle: {
        fontSize: 24,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    collegeSubtitle: {
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    infoSubtitle: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4,
    },
    section: {
        gap: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 4,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
    },
    list: {
        gap: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
    },
    rankContainer: {
        width: 36,
        alignItems: 'center',
    },
    rankText: {
        fontSize: 18,
        fontWeight: '800',
    },
    avatarContainer: {
        marginRight: 12,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    avatarFallback: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nameText: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 2,
    },
    circulationText: {
        fontSize: 12,
        fontWeight: '500',
    },
    scoreBadge: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
    },
    scoreText: {
        fontSize: 13,
        fontWeight: '800',
    },
    highestValueCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 20,
        borderWidth: 1.5,
    },
    highestValueName: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 4,
    },
    highestValueAmount: {
        fontSize: 14,
        fontWeight: '600',
    },
    emptyState: {
        padding: 32,
        alignItems: 'center',
        borderRadius: 16,
        borderWidth: 1,
    },
    emptyText: {
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
    },
});
