import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/format';

interface PriceSummaryProps {
  pricePerNight: number;
  nights: number;
  subtotal: number;
  serviceFee: number;
  taxes: number;
  total: number;
  currency?: string;
}

export const PriceSummary: React.FC<PriceSummaryProps> = ({
  pricePerNight,
  nights,
  subtotal,
  serviceFee,
  taxes,
  total,
  currency = 'USD',
}) => {
  const hasNights = nights > 0;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Price details</Text>

      <Row
        label={`${formatCurrency(pricePerNight, currency)} × ${nights} night${nights === 1 ? '' : 's'}`}
        value={hasNights ? formatCurrency(subtotal, currency) : '—'}
      />
      <Row
        label="Service fee"
        value={hasNights ? formatCurrency(serviceFee, currency) : '—'}
      />
      <Row
        label="Taxes"
        value={hasNights ? formatCurrency(taxes, currency) : '—'}
      />

      <View style={styles.divider} />

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>
          {hasNights ? formatCurrency(total, currency) : '—'}
        </Text>
      </View>
    </View>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heading: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
  },
  label: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.md,
  },
  value: {
    ...typography.body,
    color: colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  totalValue: {
    ...typography.h3,
    color: colors.primary,
  },
});
