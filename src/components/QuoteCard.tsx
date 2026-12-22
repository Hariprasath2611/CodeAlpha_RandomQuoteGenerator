import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../constants/strings';
import {
  COLORS,
  LAYOUT,
  LONG_QUOTE_THRESHOLD,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../constants/theme';
import type { Quote } from '../types/quote';

export interface QuoteCardProps {
  readonly quote: Quote;
  readonly isFavorite?: boolean;
  readonly onToggleFavorite?: () => void;
  readonly favoriteDisabled?: boolean;
}

export function QuoteCard({
  quote,
  isFavorite = false,
  onToggleFavorite,
  favoriteDisabled = false,
}: QuoteCardProps): React.JSX.Element {
  const isLongQuote = quote.text.length >= LONG_QUOTE_THRESHOLD;

  return (
    <View
      style={styles.card}
      testID="quote-card"
      accessibilityLiveRegion="polite"
      accessibilityLabel={APP_STRINGS.a11y.quoteCardLabel(quote.text, quote.author)}
    >
      <View style={styles.topRow}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText} testID="quote-category">
            {quote.category}
          </Text>
        </View>

        {onToggleFavorite ? (
          <Pressable
            onPress={onToggleFavorite}
            disabled={favoriteDisabled}
            testID="favorite-toggle-button"
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite
                ? APP_STRINGS.a11y.removeFavoriteLabel
                : APP_STRINGS.a11y.saveFavoriteLabel
            }
            accessibilityHint={
              isFavorite
                ? APP_STRINGS.a11y.removeFavoriteHint
                : APP_STRINGS.a11y.saveFavoriteHint
            }
            accessibilityState={{
              selected: isFavorite,
              disabled: favoriteDisabled,
            }}
            android_ripple={
              favoriteDisabled ? undefined : { color: COLORS.favoriteTint }
            }
            style={({ pressed }) => [
              styles.favoriteButton,
              isFavorite && styles.favoriteButtonActive,
              pressed && !favoriteDisabled && styles.favoriteButtonPressed,
              favoriteDisabled && styles.favoriteButtonDisabled,
            ]}
          >
            <Text
              style={[
                styles.favoriteIcon,
                isFavorite && styles.favoriteIconActive,
              ]}
              accessibilityElementsHidden
              importantForAccessibility="no"
            >
              {isFavorite ? '★' : '☆'}
            </Text>
            <Text
              style={[
                styles.favoriteLabel,
                isFavorite && styles.favoriteLabelActive,
              ]}
              numberOfLines={1}
            >
              {isFavorite
                ? APP_STRINGS.savedFavoriteButton
                : APP_STRINGS.saveFavoriteButton}
            </Text>
          </Pressable>
        ) : (
          <Text
            style={styles.quoteMark}
            accessibilityElementsHidden
            importantForAccessibility="no"
          >
            “
          </Text>
        )}
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator
      >
        <Text
          style={[styles.quoteText, isLongQuote && styles.longQuoteText]}
          testID="quote-text"
        >
          {quote.text}
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.divider} />
        <Text style={styles.authorText} testID="quote-author">
          — {quote.author}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: LAYOUT.cardMinHeight,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xl,
    shadowColor: '#1D2421',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  categoryBadge: {
    backgroundColor: COLORS.accentTint,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
  },
  categoryText: {
    ...TYPOGRAPHY.badge,
    color: COLORS.accent,
  },
  quoteMark: {
    fontSize: 44,
    lineHeight: 40,
    fontWeight: '700',
    color: COLORS.quoteMark,
    includeFontPadding: false,
  },
  favoriteButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
  },
  favoriteButtonActive: {
    backgroundColor: COLORS.favoriteTint,
    borderColor: COLORS.favoriteBorder,
  },
  favoriteButtonPressed: {
    opacity: 0.85,
  },
  favoriteButtonDisabled: {
    opacity: 0.55,
  },
  favoriteIcon: {
    fontSize: 15,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  favoriteIconActive: {
    color: COLORS.favorite,
  },
  favoriteLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  favoriteLabelActive: {
    color: COLORS.favorite,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  quoteText: {
    ...TYPOGRAPHY.quote,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  longQuoteText: {
    ...TYPOGRAPHY.quoteCompact,
  },
  footer: {
    paddingTop: SPACING.lg,
    gap: SPACING.md,
  },
  divider: {
    width: 40,
    height: 2,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.accent,
    opacity: 0.7,
  },
  authorText: {
    ...TYPOGRAPHY.author,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
});
