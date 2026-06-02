import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Rating } from '../components/Rating';
import { fetchPropertyById } from '../api/properties';
import { colors, radius, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/format';
import type { HomeStackParamList, Property } from '../types';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'PropertyDetail'>;
type Rt = RouteProp<HomeStackParamList, 'PropertyDetail'>;

export const PropertyDetailScreen: React.FC = () => {
  const route = useRoute<Rt>();
  const navigation = useNavigation<Nav>();
  const { propertyId } = route.params;

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchPropertyById(propertyId)
      .then((data) => {
        if (mounted && data) setProperty(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [propertyId]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (!property) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <Text style={styles.notFound}>We couldn't find that stay.</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View>
          <Image source={{ uri: property.imageUrl }} style={styles.hero} resizeMode="cover" />
          <SafeAreaView style={styles.heroOverlay} edges={['top']}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
              hitSlop={8}
            >
              <MaterialCommunityIcons name="arrow-left" size={22} color={colors.textPrimary} />
            </Pressable>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          <Text style={styles.category}>{property.category.toUpperCase()}</Text>
          <Text style={styles.title}>{property.name}</Text>

          <View style={styles.locationRow}>
            <MaterialCommunityIcons
              name="map-marker-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text style={styles.location}>{property.location}</Text>
          </View>

          <View style={styles.metaRow}>
            <Rating value={property.rating} reviewCount={property.reviewCount} />
            <Text style={styles.dot}>·</Text>
            <Text style={styles.metaText}>Hosted by {property.host}</Text>
          </View>

          <View style={styles.facts}>
            <Fact icon="bed" label={`${property.beds} bed${property.beds === 1 ? '' : 's'}`} />
            <Fact
              icon="shower"
              label={`${property.baths} bath${property.baths === 1 ? '' : 's'}`}
            />
            <Fact
              icon="account-group"
              label={`Up to ${property.maxGuests} guest${property.maxGuests === 1 ? '' : 's'}`}
            />
          </View>

          <Section title="About this place">
            <Text style={styles.description}>{property.description}</Text>
          </Section>

          <Section title="What this place offers">
            <View style={styles.chipsWrap}>
              {property.amenities.map((amenity) => (
                <Chip
                  key={amenity}
                  style={styles.amenityChip}
                  textStyle={styles.amenityText}
                  icon="check"
                >
                  {amenity}
                </Chip>
              ))}
            </View>
          </Section>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <View style={styles.footerInner}>
          <View>
            <Text style={styles.footerPrice}>
              {formatCurrency(property.pricePerNight, property.currency)}
            </Text>
            <Text style={styles.footerCaption}>per night · taxes & fees calculated next</Text>
          </View>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Booking', { propertyId: property.id })}
            contentStyle={styles.cta}
            labelStyle={styles.ctaLabel}
          >
            Book now
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
};

const Fact: React.FC<{ icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string }> = ({
  icon,
  label,
}) => (
  <View style={styles.fact}>
    <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
    <Text style={styles.factLabel}>{label}</Text>
  </View>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFound: {
    ...typography.body,
    color: colors.textSecondary,
  },
  scrollContent: {
    paddingBottom: 140,
  },
  hero: {
    width: '100%',
    height: 320,
    backgroundColor: colors.surfaceAlt,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  body: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  category: {
    ...typography.micro,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.display,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  location: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  dot: {
    ...typography.body,
    color: colors.textMuted,
    marginHorizontal: spacing.sm,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  facts: {
    flexDirection: 'row',
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fact: {
    flex: 1,
    alignItems: 'center',
  },
  factLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  section: {
    marginTop: spacing.xxl,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityChip: {
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    backgroundColor: colors.primaryLight,
  },
  amenityText: {
    color: colors.primaryDark,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  footerPrice: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  footerCaption: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  cta: {
    paddingHorizontal: spacing.lg,
    height: 48,
  },
  ctaLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
