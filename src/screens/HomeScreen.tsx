import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { CategoryPill } from '../components/CategoryPill';
import { PropertyCard } from '../components/PropertyCard';
import { SearchBar } from '../components/SearchBar';
import { SectionHeader } from '../components/SectionHeader';
import { fetchProperties } from '../api/properties';
import { getCategories } from '../data/mockProperties';
import { useAppSelector } from '../store';
import { colors, spacing, typography } from '../theme';
import type { HomeStackParamList, Property, PropertyCategory } from '../types';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Home'>;
type CategoryKey = PropertyCategory | 'All';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const user = useAppSelector((s) => s.auth.user);

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('All');

  useEffect(() => {
    let mounted = true;
    fetchProperties()
      .then((data) => {
        if (mounted) setProperties(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const featured = useMemo(() => properties.filter((p) => p.featured), [properties]);

  const trending = useMemo(() => {
    const filtered =
      activeCategory === 'All'
        ? properties
        : properties.filter((p) => p.category === activeCategory);
    return [...filtered].sort((a, b) => b.rating - a.rating);
  }, [properties, activeCategory]);

  const openProperty = useCallback(
    (propertyId: string) => {
      navigation.navigate('PropertyDetail', { propertyId });
    },
    [navigation],
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {greeting}
            {user ? `, ${user.name.split(' ')[0]}` : ''}
          </Text>
          <Text style={styles.subhead}>Find a stay you'll actually look forward to.</Text>
        </View>

        <View style={styles.searchWrap}>
          <SearchBar editable={false} onPress={() => navigation.getParent()?.navigate('SearchTab' as never)} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {getCategories().map((cat) => (
            <CategoryPill
              key={cat.key}
              label={cat.label}
              icon={cat.icon as never}
              active={activeCategory === cat.key}
              onPress={() => setActiveCategory(cat.key)}
            />
          ))}
        </ScrollView>

        <View style={styles.section}>
          <SectionHeader
            title="Featured stays"
            subtitle="Hand-picked places guests keep coming back to"
          />
          {loading ? (
            <ActivityIndicator color={colors.primary} style={styles.loader} />
          ) : (
            <FlatList
              data={featured}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <PropertyCard property={item} onPress={() => openProperty(item.id)} />
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredList}
            />
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Trending nearby"
            subtitle={
              activeCategory === 'All'
                ? 'What other travellers are booking this week'
                : `Top-rated ${activeCategory.toLowerCase()}`
            }
          />
          {loading ? (
            <ActivityIndicator color={colors.primary} style={styles.loader} />
          ) : (
            trending.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                variant="horizontal"
                onPress={() => openProperty(property.id)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  greeting: {
    ...typography.display,
    color: colors.textPrimary,
  },
  subhead: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
  },
  searchWrap: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  categories: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  section: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  featuredList: {
    paddingRight: spacing.xl,
  },
  loader: {
    marginVertical: spacing.xl,
  },
});
