import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import type { QuoteCategory } from '../types/quote';

export interface CategoryBadgeProps {
  readonly category: QuoteCategory;
  readonly testID?: string;
}

export const CategoryBadge = React.memo(function CategoryBadge({
  category,
  testID,
}: CategoryBadgeProps): React.JSX.Element {
  return (
    <View style={styles.badge}>
      <Text style={styles.label} testID={testID} numberOfLines={1}>
        {category}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    backgroundColor: COLORS.accentTint,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
    alignSelf: 'flex-start',
  },
  label: {
    ...TYPOGRAPHY.badge,
    color: COLORS.accent,
  },
});
