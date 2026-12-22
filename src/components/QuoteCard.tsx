import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
}

export function QuoteCard({ quote }: QuoteCardProps): React.JSX.Element {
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
        <Text
          style={styles.quoteMark}
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          “
        </Text>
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
