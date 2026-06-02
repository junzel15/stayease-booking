import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '../theme';

interface GuestStepperProps {
  label: string;
  caption?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}

export const GuestStepper: React.FC<GuestStepperProps> = ({
  label,
  caption,
  value,
  min = 1,
  max = 16,
  onChange,
}) => {
  const decrement = () => {
    if (value > min) onChange(value - 1);
  };
  const increment = () => {
    if (value < max) onChange(value + 1);
  };

  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      </View>
      <View style={styles.controls}>
        <Pressable
          accessibilityLabel={`Decrease ${label}`}
          onPress={decrement}
          disabled={value <= min}
          style={({ pressed }) => [
            styles.button,
            value <= min && styles.buttonDisabled,
            pressed && styles.pressed,
          ]}
        >
          <MaterialCommunityIcons
            name="minus"
            size={18}
            color={value <= min ? colors.textMuted : colors.textPrimary}
          />
        </Pressable>
        <Text style={styles.value}>{value}</Text>
        <Pressable
          accessibilityLabel={`Increase ${label}`}
          onPress={increment}
          disabled={value >= max}
          style={({ pressed }) => [
            styles.button,
            value >= max && styles.buttonDisabled,
            pressed && styles.pressed,
          ]}
        >
          <MaterialCommunityIcons
            name="plus"
            size={18}
            color={value >= max ? colors.textMuted : colors.textPrimary}
          />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  copy: {
    flex: 1,
    marginRight: spacing.md,
  },
  label: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
  },
  caption: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  buttonDisabled: {
    borderColor: colors.surfaceAlt,
    backgroundColor: colors.surfaceAlt,
  },
  value: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
    width: 36,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
