import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Switch } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';

import { useAppDispatch, useAppSelector } from '../store';
import { signOut } from '../store/authSlice';
import { clearBookings } from '../store/bookingsSlice';
import { colors, radius, shadow, spacing, typography } from '../theme';

interface PreferenceRowProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  caption: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}

const PreferenceRow: React.FC<PreferenceRowProps> = ({
  icon,
  title,
  caption,
  value,
  onValueChange,
}) => (
  <View style={styles.prefRow}>
    <View style={styles.prefIcon}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
    </View>
    <View style={styles.prefCopy}>
      <Text style={styles.prefTitle}>{title}</Text>
      <Text style={styles.prefCaption}>{caption}</Text>
    </View>
    <Switch value={value} onValueChange={onValueChange} color={colors.primary} />
  </View>
);

export const ProfileScreen: React.FC = () => {
  const user = useAppSelector((s) => s.auth.user);
  const bookingCount = useAppSelector((s) => s.bookings.items.length);
  const dispatch = useAppDispatch();

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [emailUpdates, setEmailUpdates] = useState(false);

  const handleSignOut = () => {
    dispatch(clearBookings());
    dispatch(signOut());
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profile</Text>

        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase() ?? '–'}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name ?? 'Signed out'}</Text>
            <Text style={styles.userEmail}>{user?.email ?? '—'}</Text>
            {user?.memberSince && (
              <Text style={styles.userMeta}>
                Member since {format(parseISO(user.memberSince), 'MMMM yyyy')}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatBlock label="Trips booked" value={bookingCount} />
          <StatBlock label="Saved stays" value={0} />
          <StatBlock label="Reviews" value={0} />
        </View>

        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.prefCard}>
          <PreferenceRow
            icon="bell-outline"
            title="Push notifications"
            caption="Trip reminders and price drops."
            value={notifications}
            onValueChange={setNotifications}
          />
          <View style={styles.divider} />
          <PreferenceRow
            icon="weather-night"
            title="Dark mode"
            caption="Easier on the eyes after sunset."
            value={darkMode}
            onValueChange={setDarkMode}
          />
          <View style={styles.divider} />
          <PreferenceRow
            icon="email-outline"
            title="Weekly email digest"
            caption="A handful of new stays each Friday."
            value={emailUpdates}
            onValueChange={setEmailUpdates}
          />
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.linkCard}>
          <LinkRow icon="credit-card-outline" label="Payment methods" />
          <View style={styles.divider} />
          <LinkRow icon="shield-check-outline" label="Privacy & security" />
          <View style={styles.divider} />
          <LinkRow icon="help-circle-outline" label="Help center" />
        </View>

        <Button
          mode="outlined"
          onPress={handleSignOut}
          style={styles.signOut}
          textColor={colors.error}
        >
          Sign out
        </Button>

        <Text style={styles.versionText}>StayEase v1.0.0 · Made by Elvis H. Bogsangit Jr.</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const StatBlock: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <View style={styles.stat}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const LinkRow: React.FC<{ icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string }> = ({
  icon,
  label,
}) => (
  <View style={styles.prefRow}>
    <View style={styles.prefIcon}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
    </View>
    <Text style={[styles.prefTitle, styles.linkLabel]}>{label}</Text>
    <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
  </View>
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
  title: {
    ...typography.display,
    color: colors.textPrimary,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  avatarText: {
    ...typography.h2,
    color: colors.white,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  userEmail: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 2,
  },
  userMeta: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
  prefCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    ...shadow.soft,
  },
  linkCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    ...shadow.soft,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  prefIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  prefCopy: {
    flex: 1,
    marginRight: spacing.md,
  },
  prefTitle: {
    ...typography.bodyStrong,
    color: colors.textPrimary,
  },
  prefCaption: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  linkLabel: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  signOut: {
    marginTop: spacing.xxl,
    borderColor: colors.error,
    borderRadius: radius.pill,
  },
  versionText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
