import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, HelperText, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { addDays, format, isAfter, isBefore, parse } from 'date-fns';
import { CommonActions, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { GuestStepper } from '../components/GuestStepper';
import { PriceSummary } from '../components/PriceSummary';
import { fetchPropertyById } from '../api/properties';
import { useAppDispatch } from '../store';
import { addBooking } from '../store/bookingsSlice';
import { colors, radius, spacing, typography } from '../theme';
import { computePriceBreakdown, nightsBetween, todayISO } from '../utils/format';
import type { HomeStackParamList, Property } from '../types';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Booking'>;
type Rt = RouteProp<HomeStackParamList, 'Booking'>;

interface BookingFormValues {
  checkIn: string;
  checkOut: string;
  guests: number;
  name: string;
  email: string;
  phone: string;
}

const dateString = Yup.string()
  .required('Required')
  .matches(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
  .test('valid-date', 'Enter a real date', (val) => {
    if (!val) return false;
    const d = parse(val, 'yyyy-MM-dd', new Date());
    return !isNaN(d.getTime());
  });

const BookingSchema = Yup.object().shape({
  checkIn: dateString.test('not-past', 'Check-in cannot be in the past', (val) => {
    if (!val) return false;
    const d = parse(val, 'yyyy-MM-dd', new Date());
    const today = parse(todayISO(), 'yyyy-MM-dd', new Date());
    return !isBefore(d, today);
  }),
  checkOut: dateString.test(
    'after-checkin',
    'Check-out must be after check-in',
    function (val) {
      const ci = this.parent.checkIn as string;
      if (!val || !ci) return false;
      const dOut = parse(val, 'yyyy-MM-dd', new Date());
      const dIn = parse(ci, 'yyyy-MM-dd', new Date());
      return isAfter(dOut, dIn);
    },
  ),
  guests: Yup.number().min(1).required(),
  name: Yup.string().trim().min(2, 'Enter your full name').required('Required'),
  email: Yup.string().email('Enter a valid email').required('Required'),
  phone: Yup.string()
    .matches(/^[+0-9 \-()]{7,}$/, 'Enter a valid phone number')
    .required('Required'),
});

export const BookingScreen: React.FC = () => {
  const route = useRoute<Rt>();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchPropertyById(route.params.propertyId)
      .then((data) => {
        if (mounted && data) setProperty(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [route.params.propertyId]);

  const initialValues: BookingFormValues = useMemo(
    () => ({
      checkIn: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
      checkOut: format(addDays(new Date(), 5), 'yyyy-MM-dd'),
      guests: 2,
      name: '',
      email: '',
      phone: '',
    }),
    [],
  );

  const formik = useFormik<BookingFormValues>({
    initialValues,
    validationSchema: BookingSchema,
    onSubmit: (values) => {
      if (!property) return;
      const nights = nightsBetween(values.checkIn, values.checkOut);
      const { subtotal, serviceFee, taxes, total } = computePriceBreakdown(
        property.pricePerNight,
        nights,
      );
      dispatch(
        addBooking({
          propertyId: property.id,
          propertyName: property.name,
          propertyImage: property.imageUrl,
          location: property.location,
          checkIn: values.checkIn,
          checkOut: values.checkOut,
          guests: values.guests,
          guestName: values.name.trim(),
          guestEmail: values.email.trim(),
          guestPhone: values.phone.trim(),
          nights,
          subtotal,
          serviceFee,
          taxes,
          total,
        }),
      );

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            {
              name: 'Tabs' as never,
              state: {
                routes: [
                  {
                    name: 'BookingsTab',
                    params: { justBooked: true },
                  },
                ],
                index: 0,
              },
            },
          ],
        }),
      );
    },
  });

  const nights = nightsBetween(formik.values.checkIn, formik.values.checkOut);
  const breakdown = useMemo(() => {
    if (!property) return { subtotal: 0, serviceFee: 0, taxes: 0, total: 0 };
    return computePriceBreakdown(property.pricePerNight, nights);
  }, [property, nights]);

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
        <Text style={styles.notFound}>That stay is no longer available.</Text>
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.safe}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>You're booking</Text>
          <Text style={styles.summaryName}>{property.name}</Text>
          <Text style={styles.summaryLocation}>{property.location}</Text>
        </View>

        <SectionTitle title="Trip dates" />
        <View style={styles.row}>
          <View style={styles.col}>
            <TextInput
              mode="outlined"
              label="Check-in"
              placeholder="YYYY-MM-DD"
              value={formik.values.checkIn}
              onChangeText={formik.handleChange('checkIn')}
              onBlur={formik.handleBlur('checkIn')}
              autoCapitalize="none"
              autoCorrect={false}
              error={!!(formik.touched.checkIn && formik.errors.checkIn)}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />
            {formik.touched.checkIn && formik.errors.checkIn ? (
              <HelperText type="error">{formik.errors.checkIn}</HelperText>
            ) : null}
          </View>
          <View style={styles.gap} />
          <View style={styles.col}>
            <TextInput
              mode="outlined"
              label="Check-out"
              placeholder="YYYY-MM-DD"
              value={formik.values.checkOut}
              onChangeText={formik.handleChange('checkOut')}
              onBlur={formik.handleBlur('checkOut')}
              autoCapitalize="none"
              autoCorrect={false}
              error={!!(formik.touched.checkOut && formik.errors.checkOut)}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />
            {formik.touched.checkOut && formik.errors.checkOut ? (
              <HelperText type="error">{formik.errors.checkOut}</HelperText>
            ) : null}
          </View>
        </View>

        <SectionTitle title="Guests" />
        <View style={styles.stepperCard}>
          <GuestStepper
            label="Guests"
            caption={`This place fits up to ${property.maxGuests}`}
            value={formik.values.guests}
            min={1}
            max={property.maxGuests}
            onChange={(n) => formik.setFieldValue('guests', n)}
          />
        </View>

        <SectionTitle title="Your details" />
        <TextInput
          mode="outlined"
          label="Full name"
          value={formik.values.name}
          onChangeText={formik.handleChange('name')}
          onBlur={formik.handleBlur('name')}
          autoCapitalize="words"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
          error={!!(formik.touched.name && formik.errors.name)}
        />
        {formik.touched.name && formik.errors.name ? (
          <HelperText type="error">{formik.errors.name}</HelperText>
        ) : null}

        <View style={styles.spacer} />
        <TextInput
          mode="outlined"
          label="Email"
          value={formik.values.email}
          onChangeText={formik.handleChange('email')}
          onBlur={formik.handleBlur('email')}
          autoCapitalize="none"
          keyboardType="email-address"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
          error={!!(formik.touched.email && formik.errors.email)}
        />
        {formik.touched.email && formik.errors.email ? (
          <HelperText type="error">{formik.errors.email}</HelperText>
        ) : null}

        <View style={styles.spacer} />
        <TextInput
          mode="outlined"
          label="Phone"
          value={formik.values.phone}
          onChangeText={formik.handleChange('phone')}
          onBlur={formik.handleBlur('phone')}
          keyboardType="phone-pad"
          outlineColor={colors.border}
          activeOutlineColor={colors.primary}
          error={!!(formik.touched.phone && formik.errors.phone)}
        />
        {formik.touched.phone && formik.errors.phone ? (
          <HelperText type="error">{formik.errors.phone}</HelperText>
        ) : null}

        <View style={styles.summarySpacer} />

        <PriceSummary
          pricePerNight={property.pricePerNight}
          nights={nights}
          subtotal={breakdown.subtotal}
          serviceFee={breakdown.serviceFee}
          taxes={breakdown.taxes}
          total={breakdown.total}
          currency={property.currency}
        />

        <Button
          mode="contained"
          onPress={() => formik.handleSubmit()}
          style={styles.cta}
          contentStyle={styles.ctaContent}
          labelStyle={styles.ctaLabel}
          disabled={!formik.isValid || formik.isSubmitting}
        >
          Confirm booking
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const SectionTitle: React.FC<{ title: string }> = ({ title }) => (
  <Text style={styles.sectionTitle}>{title}</Text>
);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFound: {
    ...typography.body,
    color: colors.textSecondary,
  },
  summaryCard: {
    padding: spacing.lg,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
  },
  summaryLabel: {
    ...typography.micro,
    color: colors.primaryDark,
    textTransform: 'uppercase',
  },
  summaryName: {
    ...typography.h2,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  summaryLocation: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
  },
  col: {
    flex: 1,
  },
  gap: {
    width: spacing.md,
  },
  stepperCard: {
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  spacer: {
    height: spacing.md,
  },
  summarySpacer: {
    height: spacing.xl,
  },
  cta: {
    marginTop: spacing.xl,
    borderRadius: radius.pill,
  },
  ctaContent: {
    height: 52,
  },
  ctaLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
