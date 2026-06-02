import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRoute, RouteProp } from '@react-navigation/native';
import { isBefore, parseISO, startOfDay } from 'date-fns';

import { useAppDispatch, useAppSelector } from '../store';
import { cancelBooking } from '../store/bookingsSlice';
import { colors, radius, shadow, spacing, typography } from '../theme';
import { formatCurrency, formatDateDisplay } from '../utils/format';
import type { Booking, TabParamList } from '../types';

type Rt = RouteProp<TabParamList, 'BookingsTab'>;

type Segment = 'upcoming' | 'past';

export const MyBookingsScreen: React.FC = () => {
  const route = useRoute<Rt>();
  const dispatch = useAppDispatch();
  const bookings = useAppSelector((s) => s.bookings.items);

  const [segment, setSegment] = useState<Segment>('upcoming');
  const [snackVisible, setSnackVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      if (route.params?.justBooked) {
        setSnackVisible(true);
      }
    }, [route.params]),
  );

  const { upcoming, past } = useMemo(() => {
    const today = startOfDay(new Date());
    const up: Booking[] = [];
    const pa: Booking[] = [];
    bookings.forEach((b) => {
      const checkOut = parseISO(b.checkOut);
      if (isBefore(checkOut, today)) {
        pa.push(b);
      } else {
        up.push(b);
      }
    });
    up.sort((a, b) => a.checkIn.localeCompare(b.checkIn));
    pa.sort((a, b) => b.checkIn.localeCompare(a.checkIn));
    return { upcoming: up, past: pa };
  }, [bookings]);

  const list = segment === 'upcoming' ? upcoming : past;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My bookings</Text>
        <Text style={styles.subtitle}>Trips you've booked through StayEase.</Text>
      </View>

      <View style={styles.segmentRow}>
        <SegmentButton
          label={`Upcoming (${upcoming.length})`}
          active={segment === 'upcoming'}
          onPress={() => setSegment('upcoming')}
        />
        <SegmentButton
          label={`Past (${past.length})`}
          active={segment === 'past'}
          onPress={() => setSegment('past')}
        />
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            isPast={segment === 'past'}
            onCancel={() => dispatch(cancelBooking(item.id))}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            title={segment === 'upcoming' ? 'No upcoming trips yet' : 'No past trips'}
            body={
              segment === 'upcoming'
                ? 'Find a place you love and book it — your trips will show up here.'
                : 'Once a stay wraps up, you can revisit the details here.'
            }
          />
        }
      />

      <Snackbar
        visible={snackVisible}
        onDismiss={() => setSnackVisible(false)}
        duration={3500}
        style={styles.snack}
      >
        Booking confirmed. We've emailed you the details.
      </Snackbar>
    </SafeAreaView>
  );
};

const SegmentButton: React.FC<{ label: string; active: boolean; onPress: () => void }> = ({
  label,
  active,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.segment,
      active && styles.segmentActive,
      pressed && styles.pressed,
    ]}
  >
    <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>{label}</Text>
  </Pressable>
);

interface BookingCardProps {
  booking: Booking;
  isPast: boolean;
  onCancel: () => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, isPast, onCancel }) => (
  <View style={styles.card}>
    <Image source={{ uri: booking.propertyImage }} style={styles.cardImage} resizeMode="cover" />
    <View style={styles.cardBody}>
      <Text style={styles.cardName} numberOfLines={1}>
        {booking.propertyName}
      </Text>
      <View style={styles.row}>
        <MaterialCommunityIcons name="map-marker-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.cardLocation} numberOfLines={1}>
          {booking.location}
        </Text>
      </View>
      <View style={styles.row}>
        <MaterialCommunityIcons name="calendar" size={14} color={colors.textSecondary} />
        <Text style={styles.cardDates}>
          {formatDateDisplay(booking.checkIn)} → {formatDateDisplay(booking.checkOut)}
        </Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardTotal}>{formatCurrency(booking.total)}</Text>
        {!isPast && (
          <Pressable onPress={onCancel} hitSlop={8}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
        )}
      </View>
    </View>
  </View>
);

const EmptyState: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <View style={styles.empty}>
    <View style={styles.emptyIcon}>
      <MaterialCommunityIcons name="luggage" size={36} color={colors.primary} />
    </View>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyBody}>{body}</Text>
  </View>
);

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
    ...typography.display,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 2,
  },
  segmentRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    borderRadius: radius.pill,
  },
  segmentActive: {
    backgroundColor: colors.white,
    ...shadow.soft,
  },
  segmentLabel: {
    ...typography.bodyStrong,
    color: colors.textSecondary,
  },
  segmentLabelActive: {
    color: colors.textPrimary,
  },
  pressed: {
    opacity: 0.7,
  },
  listContent: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  cardImage: {
    width: 110,
    height: 140,
    backgroundColor: colors.surfaceAlt,
  },
  cardBody: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  cardName: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  cardLocation: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  cardDates: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  cardTotal: {
    ...typography.bodyStrong,
    color: colors.primary,
  },
  cancel: {
    ...typography.bodyStrong,
    color: colors.error,
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.xl,
  },
  snack: {
    backgroundColor: colors.textPrimary,
    marginBottom: spacing.xl,
  },
});
