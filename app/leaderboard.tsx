import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { LeaderboardEntry, useLeaderboard } from '@/hooks/useLeaderboard';
import { useUserCollege } from '@/hooks/useUserCollege';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Image, ImageBackground, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LeaderboardScreen() {
    const { college } = useUserCollege();
    const { collegeLeaderboard, nationalLeaderboard, highestValueSeller, loading } = useLeaderboard(college?._id);
    const { colors, isDark } = useTheme();
    const router = useRouter();

    const liquidAnim1 = useRef(new Animated.Value(0)).current;
    const liquidAnim2 = useRef(new Animated.Value(0)).current;
    const liquidAnim3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animateLiquid = () => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(liquidAnim1, { toValue: 1, duration: 8000, useNativeDriver: true }),
                    Animated.timing(liquidAnim1, { toValue: 0, duration: 8000, useNativeDriver: true }),
                ])
            ).start();

            Animated.loop(
                Animated.sequence([
                    Animated.timing(liquidAnim2, { toValue: 1, duration: 10000, useNativeDriver: true }),
                    Animated.timing(liquidAnim2, { toValue: 0, duration: 10000, useNativeDriver: true }),
                ])
            ).start();

            Animated.loop(
                Animated.sequence([
                    Animated.timing(liquidAnim3, { toValue: 1, duration: 12000, useNativeDriver: true }),
                    Animated.timing(liquidAnim3, { toValue: 0, duration: 12000, useNativeDriver: true }),
                ])
            ).start();
        };

        animateLiquid();
    }, [liquidAnim1, liquidAnim2, liquidAnim3]);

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
        const rankColor = index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : colors.textSecondary;

        return (
            <TouchableOpacity
                key={seller.sellerId}
                onPress={() => router.push({ pathname: '/user/[uid]', params: { uid: seller.sellerId } })}
                activeOpacity={0.7}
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
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
            <View style={styles.liquidBackground}>
                <Animated.View
                    style={[
                        styles.liquidBlob,
                        {
                            backgroundColor: '#5227FF',
                            opacity: 0.1,
                            transform: [
                                { translateX: liquidAnim1.interpolate({ inputRange: [0, 1], outputRange: [-100, 100] }) },
                                { translateY: liquidAnim1.interpolate({ inputRange: [0, 1], outputRange: [-50, 50] }) },
                                { scale: liquidAnim1.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.2, 1] }) },
                            ],
                        },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.liquidBlob,
                        {
                            backgroundColor: '#FF9FFC',
                            opacity: 0.1,
                            transform: [
                                { translateX: liquidAnim2.interpolate({ inputRange: [0, 1], outputRange: [80, -80] }) },
                                { translateY: liquidAnim2.interpolate({ inputRange: [0, 1], outputRange: [60, -60] }) },
                                { scale: liquidAnim2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.1, 0.8] }) },
                            ],
                        },
                    ]}
                />
                <Animated.View
                    style={[
                        styles.liquidBlob,
                        {
                            backgroundColor: '#B19EEF',
                            opacity: 0.1,
                            transform: [
                                { translateX: liquidAnim3.interpolate({ inputRange: [0, 1], outputRange: [-60, 60] }) },
                                { translateY: liquidAnim3.interpolate({ inputRange: [0, 1], outputRange: [80, -80] }) },
                                { scale: liquidAnim3.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1.1, 0.9, 1.1] }) },
                            ],
                        },
                    ]}
                />
            </View>

            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <IconSymbol name="chevron.left" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Campus Leaderboard</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <ImageBackground
                    source={require('@/assets/muj_ghibli.png')}
                    style={styles.celebratoryHeader}
                    imageStyle={{ borderRadius: 24, opacity: 0.85 }}
                >
                    <View style={styles.celebratoryOverlay}>
                        <Text style={[styles.mainTitle, { color: '#FFFFFF' }]}>Top Sellers</Text>
                        {college && (
                            <Text style={[styles.collegeSubtitle, { color: '#DFDFFF' }]}>
                                {college.name}
                            </Text>
                        )}
                        <Text style={[styles.infoSubtitle, { color: 'rgba(255, 255, 255, 0.9)' }]}>
                            Climb the ranks by listing items!
                        </Text>
                    </View>
                </ImageBackground>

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
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(124, 58, 237, 0.2)',
        backgroundColor: '#1E1B4B',
    },
    celebratoryOverlay: {
        paddingVertical: 32,
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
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
    liquidBackground: {
        ...StyleSheet.absoluteFillObject,
        overflow: 'hidden',
        zIndex: -1,
    },
    liquidBlob: {
        position: 'absolute',
        width: 400,
        height: 400,
        borderRadius: 200,
        top: '20%',
        left: '10%',
        // fallback blur for native, proper shadow on some platforms
        shadowColor: "#5227FF",
        shadowOffset: {
            width: 0,
            height: 0,
        },
        shadowOpacity: 0.8,
        shadowRadius: 40,
        elevation: 0,
    },
});
