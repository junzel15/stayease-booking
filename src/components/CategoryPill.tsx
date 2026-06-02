import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '../theme';

interface CategoryPillProps {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  active?: boolean;
  onPress: () => void;
}

export const CategoryPill: React.FC<CategoryPillProps> = ({ label, icon, active = false, onPress }) => {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
      <View style={[styles.pill, active && styles.pillActive]}>
        <MaterialCommunityIcons
          name={icon}
          size={18}
          color={active ? colors.white : colors.textSecondary}
        />
        <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  pillActive: {
    backgroundColor: colors.primary,
  },
  label: {
    ...typography.bodyStrong,
    color: colors.textSecondary,
    marginLeft: spacing.xs + 2,
  },
  labelActive: {
    color: colors.white,
  },
  pressed: {
    opacity: 0.7,
  },
});
