import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../constants/strings';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { ALL_CATEGORIES, type QuoteFilter } from '../types/quote';

export interface ScreenHeaderProps {
  readonly title?: string;
  readonly subtitle?: string;
  readonly viewedCount?: number;
  readonly totalQuotes?: number;
  readonly activeFilter?: QuoteFilter;
}

export function ScreenHeader({
  title = APP_STRINGS.appTitle,
  subtitle = APP_STRINGS.appSubtitle,
  viewedCount = 0,
  totalQuotes = 0,
  activeFilter = ALL_CATEGORIES,
}: ScreenHeaderProps): React.JSX.Element {
  const showCounter = totalQuotes > 0 && viewedCount > 0;

  return (
    <View style={styles.container}>
      <View style={styles.textGroup}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      {showCounter ? (
        <View
          style={styles.counterPill}
          accessible
          accessibilityLabel={APP_STRINGS.a11y.collectionCounter(
            viewedCount,
            totalQuotes,
            activeFilter
          )}
          testID="quote-counter"
        >
          <Text style={styles.counterText}>
            {viewedCount} / {totalQuotes}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  textGroup: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.title,
    color: COLORS.textPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.textSecondary,
  },
  counterPill: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    marginTop: 2,
  },
  counterText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});
