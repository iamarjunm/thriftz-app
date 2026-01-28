import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { IconSymbol } from './icon-symbol';

interface StarRatingProps {
  rating: number;
  size?: number;
  readonly?: boolean;
  onRatingChange?: (rating: number) => void;
  showValue?: boolean;
  valueStyle?: any;
}

export function StarRating({ 
  rating, 
  size = 16, 
  readonly = true, 
  onRatingChange,
  showValue = false,
  valueStyle
}: StarRatingProps) {
  const renderStar = (starNumber: number) => {
    const filled = starNumber <= rating;
    const color = filled ? '#F59E0B' : '#D1D5DB';
    
    if (readonly) {
      return (
        <IconSymbol
          key={starNumber}
          name="star.fill"
          size={size}
          color={color}
        />
      );
    }
    
    return (
      <TouchableOpacity
        key={starNumber}
        onPress={() => onRatingChange?.(starNumber)}
        style={styles.starButton}
        activeOpacity={0.7}
      >
        <IconSymbol
          name="star.fill"
          size={size}
          color={color}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map(renderStar)}
      </View>
      {showValue && (
        <View style={styles.ratingValue}>
          <Text style={[styles.ratingText, valueStyle]}>
            {rating.toFixed(1)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  starButton: {
    padding: 2,
  },
  ratingValue: {
    marginLeft: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
});
