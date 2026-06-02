import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, spacing, typography } from '../theme';

interface RatingProps {
  value: number;
  reviewCount?: number;
  compact?: boolean;
}

export const Rating: React.FC<RatingProps> = ({ value, reviewCount, compact = false }) => {
  return (
    <View style={styles.row}>
      <MaterialCommunityIcons name="star" size={compact ? 14 : 16} color={colors.star} />
      <Text style={[styles.value, compact && styles.compactText]}>{value.toFixed(2)}</Text>
      {typeof reviewCount === 'number' && (
        <Text style={[styles.reviews, compact && styles.compactText]}>
          {' '}({reviewCount.toLocaleString()})
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    marginLeft: spacing.xs,
  },
  reviews: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  compactText: {
    fontSize: 12,
  },
});
