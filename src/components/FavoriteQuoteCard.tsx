import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../constants/strings';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import type { FavoriteQuote } from '../types/favorite';

export interface FavoriteQuoteCardProps {
  readonly quote: FavoriteQuote;
  readonly onRemove: (quoteId: string) => void;
  readonly disableRemove?: boolean;
}

export function FavoriteQuoteCard({
  quote,
  onRemove,
  disableRemove = false,
}: FavoriteQuoteCardProps): React.JSX.Element {
  return (
    <View style={styles.card} testID={`favorite-card-${quote.id}`}>
      <View style={styles.topRow}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{quote.category}</Text>
        </View>

        <Pressable
          onPress={() => onRemove(quote.id)}
          disabled={disableRemove}
          testID={`remove-favorite-${quote.id}`}
          accessibilityRole="button"
          accessibilityLabel={APP_STRINGS.a11y.removeSavedQuoteLabel(quote.author)}
          accessibilityHint={APP_STRINGS.a11y.removeFavoriteHint}
          accessibilityState={{ disabled: disableRemove }}
          android_ripple={disableRemove ? undefined : { color: COLORS.errorTint }}
          style={({ pressed }) => [
            styles.removeButton,
            pressed && !disableRemove && styles.removeButtonPressed,
            disableRemove && styles.removeButtonDisabled,
          ]}
        >
          <Text style={styles.removeText}>{APP_STRINGS.removeFavoriteButton}</Text>
        </Pressable>
      </View>

      <Text style={styles.quoteText}>{quote.text}</Text>

      <Text style={styles.authorText}>— {quote.author}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    gap: SPACING.md,
    shadowColor: '#1D2421',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  categoryBadge: {
    backgroundColor: COLORS.accentTint,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  categoryText: {
    ...TYPOGRAPHY.badge,
    color: COLORS.accent,
  },
  removeButton: {
    minHeight: 36,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonPressed: {
    backgroundColor: COLORS.errorTint,
    borderColor: COLORS.error,
  },
  removeButtonDisabled: {
    opacity: 0.55,
  },
  removeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.error,
  },
  quoteText: {
    ...TYPOGRAPHY.quoteCompact,
    fontSize: 16,
    lineHeight: 25,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  authorText: {
    ...TYPOGRAPHY.author,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
});
