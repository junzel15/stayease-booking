import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { PropertyCard } from '../components/PropertyCard';
import { SearchBar } from '../components/SearchBar';
import { searchProperties } from '../api/properties';
import { colors, radius, spacing, typography } from '../theme';
import type { Property, SearchStackParamList } from '../types';

type Nav = NativeStackNavigationProp<SearchStackParamList, 'Search'>;

const PRICE_BUCKETS: Array<{ key: string; label: string; max?: number }> = [
  { key: 'any', label: 'Any price' },
  { key: 'lt200', label: 'Under $200', max: 200 },
  { key: 'lt300', label: 'Under $300', max: 300 },
  { key: 'lt500', label: 'Under $500', max: 500 },
];

const GUEST_BUCKETS: Array<{ key: string; label: string; min?: number }> = [
  { key: 'any', label: 'Any guests' },
  { key: 'g2', label: '2+ guests', min: 2 },
  { key: 'g4', label: '4+ guests', min: 4 },
  { key: 'g6', label: '6+ guests', min: 6 },
];

export const SearchScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();

  const [query, setQuery] = useState('');
  const [priceKey, setPriceKey] = useState<string>('any');
  const [guestKey, setGuestKey] = useState<string>('any');
  const [results, setResults] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const filters = useMemo(() => {
    const price = PRICE_BUCKETS.find((p) => p.key === priceKey);
    const guests = GUEST_BUCKETS.find((g) => g.key === guestKey);
    return {
      query,
      maxPrice: price?.max,
      minGuests: guests?.min,
    };
  }, [query, priceKey, guestKey]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const handle = setTimeout(() => {
      searchProperties(filters)
        .then((data) => {
          if (!cancelled) setResults(data);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [filters]);

  const openProperty = useCallback(
    (propertyId: string) => {
      navigation.navigate('PropertyDetail', { propertyId });
    },
    [navigation],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Search stays</Text>
        <Text style={styles.subtitle}>
          Filter by destination, budget, and group size.
        </Text>
        <View style={styles.searchWrap}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="City, country, or neighbourhood"
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {PRICE_BUCKETS.map((bucket) => (
          <Chip
            key={bucket.key}
            selected={priceKey === bucket.key}
            onPress={() => setPriceKey(bucket.key)}
            style={[styles.chip, priceKey === bucket.key && styles.chipActive]}
            textStyle={priceKey === bucket.key ? styles.chipTextActive : styles.chipText}
            showSelectedOverlay={false}
          >
            {bucket.label}
          </Chip>
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {GUEST_BUCKETS.map((bucket) => (
          <Chip
            key={bucket.key}
            selected={guestKey === bucket.key}
            onPress={() => setGuestKey(bucket.key)}
            style={[styles.chip, guestKey === bucket.key && styles.chipActive]}
            textStyle={guestKey === bucket.key ? styles.chipTextActive : styles.chipText}
            showSelectedOverlay={false}
          >
            {bucket.label}
          </Chip>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              variant="horizontal"
              onPress={() => openProperty(item.id)}
            />
          )}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.resultCount}>
              {results.length} stay{results.length === 1 ? '' : 's'} match your filters
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No matching stays</Text>
              <Text style={styles.emptyBody}>
                Try widening your price range or clearing the search.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 2,
  },
  searchWrap: {
    marginTop: spacing.lg,
  },
  chipRow: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  chip: {
    marginRight: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  list: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  resultCount: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  empty: {
    paddingTop: spacing.xxl,
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
});
