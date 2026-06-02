import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing, typography } from '../theme';
import type { Property } from '../types';
import { formatCurrency } from '../utils/format';
import { Rating } from './Rating';

interface PropertyCardProps {
  property: Property;
  variant?: 'horizontal' | 'vertical';
  onPress: () => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  variant = 'vertical',
  onPress,
}) => {
  const isHorizontal = variant === 'horizontal';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        isHorizontal ? styles.horizontalCard : styles.verticalCard,
        pressed && styles.pressed,
      ]}
    >
      <Image
        source={{ uri: property.imageUrl }}
        style={isHorizontal ? styles.horizontalImage : styles.verticalImage}
        resizeMode="cover"
      />
      <View style={isHorizontal ? styles.horizontalBody : styles.verticalBody}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={1}>
            {property.name}
          </Text>
          <Rating value={property.rating} compact />
        </View>
        <View style={styles.locationRow}>
          <MaterialCommunityIcons name="map-marker-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>
            {property.location}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>
            {property.beds} bed{property.beds === 1 ? '' : 's'} · {property.baths} bath
            {property.baths === 1 ? '' : 's'}
          </Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatCurrency(property.pricePerNight, property.currency)}</Text>
          <Text style={styles.perNight}> / night</Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.card,
  },
  verticalCard: {
    width: 260,
    marginRight: spacing.lg,
  },
  horizontalCard: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  verticalImage: {
    width: '100%',
    height: 170,
    backgroundColor: colors.surfaceAlt,
  },
  horizontalImage: {
    width: 120,
    height: 130,
    backgroundColor: colors.surfaceAlt,
  },
  verticalBody: {
    padding: spacing.md,
  },
  horizontalBody: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  location: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  metaRow: {
    marginTop: 4,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: spacing.sm,
  },
  price: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    fontSize: 17,
  },
  perNight: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.997 }],
  },
});
