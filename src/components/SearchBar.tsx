import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, shadow, spacing, typography } from '../theme';

interface SearchBarProps {
  value?: string;
  placeholder?: string;
  editable?: boolean;
  onChangeText?: (text: string) => void;
  onPress?: () => void;
  onSubmitEditing?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  placeholder = 'Where are you going?',
  editable = true,
  onChangeText,
  onPress,
  onSubmitEditing,
}) => {
  if (!editable && onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
        <MaterialCommunityIcons name="magnify" size={22} color={colors.textSecondary} />
        <Text style={styles.placeholder}>{value || placeholder}</Text>
        <View style={styles.iconBadge}>
          <MaterialCommunityIcons name="tune-variant" size={18} color={colors.white} />
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name="magnify" size={22} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        returnKeyType="search"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.soft,
  },
  input: {
    flex: 1,
    marginLeft: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
    padding: 0,
  },
  placeholder: {
    flex: 1,
    marginLeft: spacing.sm,
    ...typography.body,
    color: colors.textMuted,
  },
  iconBadge: {
    backgroundColor: colors.primary,
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
