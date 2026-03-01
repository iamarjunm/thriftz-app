import { useAuth } from '@/contexts/AuthContext';
import { sanityClient } from '@/lib/sanity';
import { useCallback, useEffect, useState } from 'react';

export type UserStats = {
    totalListings: number;
    listingsThisWeek: number;
    keptInCirculation: number;
    sellerLevel: 'Starter Seller' | 'Active Seller' | 'Power Seller';
    nextLevelProgress: {
        current: number;
        target: number;
        nextLevelName: string | null;
    };
};

export function useUserStats() {
    const [stats, setStats] = useState<UserStats>({
        totalListings: 0,
        listingsThisWeek: 0,
        keptInCirculation: 0,
        sellerLevel: 'Starter Seller',
        nextLevelProgress: { current: 0, target: 5, nextLevelName: 'Active Seller' },
    });
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const fetchStats = useCallback(async () => {
        if (!user?.uid) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            // Query for all listings (removed approvalStatus constraint per user request)
            const query = `*[_type == "productListing" && seller->uid == $uid] {
        _id,
        _createdAt,
        price,
        listingType
      }`;

            const listings = await sanityClient.fetch(query, { uid: user.uid });

            const totalListings = listings.length;

            // Calculate this week's listings
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

            let listingsThisWeek = 0;
            let keptInCirculation = 0;

            listings.forEach((listing: any) => {
                if (new Date(listing._createdAt) > oneWeekAgo) {
                    listingsThisWeek++;
                }
                if (listing.listingType === 'sell' && listing.price) {
                    keptInCirculation += listing.price;
                }
            });

            // Compute Seller Level
            let sellerLevel: 'Starter Seller' | 'Active Seller' | 'Power Seller' = 'Starter Seller';
            let current = totalListings;
            let target = 5;
            let nextLevelName: string | null = 'Active Seller';

            if (totalListings >= 20) {
                sellerLevel = 'Power Seller';
                target = totalListings; // Maxed out
                nextLevelName = null;
            } else if (totalListings >= 5) {
                sellerLevel = 'Active Seller';
                target = 20;
                nextLevelName = 'Power Seller';
            }

            setStats({
                totalListings,
                listingsThisWeek,
                keptInCirculation,
                sellerLevel,
                nextLevelProgress: {
                    current,
                    target,
                    nextLevelName,
                }
            });

        } catch (error) {
            console.error('Error fetching user stats:', error);
        } finally {
            setLoading(false);
        }
    }, [user?.uid]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return { stats, loading, refetch: fetchStats };
}
