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
  readonly counterText?: string;
  readonly counterAccessibilityLabel?: string;
}

export function ScreenHeader({
  title = APP_STRINGS.appTitle,
  subtitle = APP_STRINGS.appSubtitle,
  viewedCount = 0,
  totalQuotes = 0,
  activeFilter = ALL_CATEGORIES,
  counterText,
  counterAccessibilityLabel,
}: ScreenHeaderProps): React.JSX.Element {
  const showCounter =
    counterText !== undefined || (totalQuotes > 0 && viewedCount > 0);
  const resolvedCounterText = counterText ?? `${viewedCount} / ${totalQuotes}`;
  const resolvedCounterLabel =
    counterAccessibilityLabel ??
    APP_STRINGS.a11y.collectionCounter(viewedCount, totalQuotes, activeFilter);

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
          accessibilityLabel={resolvedCounterLabel}
          testID="quote-counter"
        >
          <Text style={styles.counterText} numberOfLines={1}>
            {resolvedCounterText}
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
    flexShrink: 0,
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
