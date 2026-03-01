import { sanityClient } from '@/lib/sanity';
import { useCallback, useEffect, useState } from 'react';

export type LeaderboardEntry = {
    sellerId: string;
    fullName: string;
    profileImageUri: string | null;
    listingsThisWeek: number;
    amountKeptInCirculation: number;
};

export function useLeaderboard(collegeId?: string) {
    const [collegeLeaderboard, setCollegeLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [nationalLeaderboard, setNationalLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [highestValueSeller, setHighestValueSeller] = useState<LeaderboardEntry | null>(null);
    const [loading, setLoading] = useState(true);

    const processListings = (listings: any[]) => {
        const sellerCounts: Record<string, { count: number, name: string, image: any, value: number }> = {};

        listings.forEach((listing: any) => {
            if (!listing.seller) return;

            const sid = listing.seller._id;
            if (!sellerCounts[sid]) {
                sellerCounts[sid] = {
                    count: 0,
                    value: 0,
                    name: listing.seller.fullName || "Anonymous",
                    image: listing.seller.profileImage || null
                };
            }
            sellerCounts[sid].count++;

            // Add price if it's a sell listing
            if (listing.listingType === 'sell' && listing.price) {
                sellerCounts[sid].value += listing.price;
            }
        });

        const mapped: LeaderboardEntry[] = Object.entries(sellerCounts).map(([key, val]) => {
            return {
                sellerId: key,
                fullName: val.name,
                profileImageUri: val.image?.asset?._ref || null,
                listingsThisWeek: val.count,
                amountKeptInCirculation: val.value
            };
        });

        return mapped;
    }

    const fetchLeaderboard = useCallback(async () => {
        try {
            setLoading(true);

            // Removed 7-day threshold per user request to show all-time accurate listing numbers

            // National Query
            const nationalQuery = `*[_type == "productListing"] {
                price,
                listingType,
                seller->{
                    _id,
                    fullName,
                    profileImage
                }
            }`;

            const allListings = await sanityClient.fetch(nationalQuery);
            const nationalEntries = processListings(allListings);

            // Sort by count descending
            nationalEntries.sort((a, b) => b.listingsThisWeek - a.listingsThisWeek);
            setNationalLeaderboard(nationalEntries.slice(0, 5)); // Top 5 national

            // College Query
            if (collegeId) {
                const collegeQuery = `*[_type == "productListing" && seller->college._ref == "${collegeId}"] {
                    price,
                    listingType,
                    seller->{
                        _id,
                        fullName,
                        profileImage
                    }
                }`;
                const collegeListings = await sanityClient.fetch(collegeQuery);
                const collegeEntries = processListings(collegeListings);

                // Highest Value Seller (by circulation amount) in the college
                const sortedByValue = [...collegeEntries].sort((a, b) => b.amountKeptInCirculation - a.amountKeptInCirculation);
                if (sortedByValue.length > 0 && sortedByValue[0].amountKeptInCirculation > 0) {
                    setHighestValueSeller(sortedByValue[0]);
                } else {
                    setHighestValueSeller(null);
                }

                // Top Sellers by count in the college
                collegeEntries.sort((a, b) => b.listingsThisWeek - a.listingsThisWeek);
                setCollegeLeaderboard(collegeEntries.slice(0, 10));

            } else {
                setCollegeLeaderboard([]);
                setHighestValueSeller(null);
            }

        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        } finally {
            setLoading(false);
        }
    }, [collegeId]);

    useEffect(() => {
        fetchLeaderboard();
    }, [fetchLeaderboard]);

    return {
        collegeLeaderboard,
        nationalLeaderboard,
        highestValueSeller,
        loading,
        refetch: fetchLeaderboard
    };
}
