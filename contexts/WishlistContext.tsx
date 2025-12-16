import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WishlistContextType {
  wishlistIds: Set<string>;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  getWishlistCount: () => number;
  clearWishlist: () => void; // Add this method
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const WISHLIST_STORAGE_KEY = '@thriftz_wishlist';

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  // Load wishlist from AsyncStorage on mount
  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const stored = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
        if (stored) {
          setWishlistIds(new Set(JSON.parse(stored)));
        }
      } catch (error) {
        console.error('Error loading wishlist:', error);
      }
    };

    loadWishlist();
  }, []);

  // Save wishlist to AsyncStorage whenever it changes
  useEffect(() => {
    const saveWishlist = async () => {
      try {
        await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(Array.from(wishlistIds)));
      } catch (error) {
        console.error('Error saving wishlist:', error);
      }
    };

    saveWishlist();
  }, [wishlistIds]);

  const isInWishlist = useCallback((id: string) => {
    return wishlistIds.has(id);
  }, [wishlistIds]);

  const toggleWishlist = useCallback((id: string) => {
    setWishlistIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const getWishlistCount = useCallback(() => {
    return wishlistIds.size;
  }, [wishlistIds]);

  const clearWishlist = useCallback(() => {
    setWishlistIds(new Set());
  }, []);

  const value = {
    wishlistIds,
    isInWishlist,
    toggleWishlist,
    getWishlistCount,
    clearWishlist, // Add to value
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
