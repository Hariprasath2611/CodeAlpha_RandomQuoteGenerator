import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../constants/strings';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import {
  QUOTE_FILTER_OPTIONS,
  type QuoteCategoryCounts,
  type QuoteFilter,
} from '../types/quote';

export interface CategoryFilterBarProps {
  readonly selectedFilter: QuoteFilter;
  readonly categoryCounts: QuoteCategoryCounts;
  readonly onSelectFilter: (filter: QuoteFilter) => void;
  readonly disabled?: boolean;
}

export const CategoryFilterBar = React.memo(function CategoryFilterBar({
  selectedFilter,
  categoryCounts,
  onSelectFilter,
  disabled = false,
}: CategoryFilterBarProps): React.JSX.Element {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        accessibilityLabel={APP_STRINGS.a11y.filterBarLabel}
        testID="category-filter-bar"
      >
        {QUOTE_FILTER_OPTIONS.map((option) => {
          const isSelected = option === selectedFilter;
          const count = categoryCounts[option];
          const label =
            option === 'All' ? APP_STRINGS.allCategoriesLabel : option;

          return (
            <Pressable
              key={option}
              onPress={() => onSelectFilter(option)}
              disabled={disabled}
              hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
              testID={`filter-chip-${option}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled }}
              accessibilityLabel={APP_STRINGS.a11y.filterOptionLabel(
                label,
                count,
                isSelected
              )}
              accessibilityHint={APP_STRINGS.a11y.filterOptionHint(label)}
              android_ripple={
                disabled
                  ? undefined
                  : {
                      color: isSelected
                        ? COLORS.accentPressed
                        : COLORS.surfacePressed,
                    }
              }
              style={({ pressed }) => [
                styles.chip,
                isSelected && styles.chipSelected,
                pressed && !disabled && !isSelected && styles.chipPressed,
                pressed && !disabled && isSelected && styles.chipSelectedPressed,
                disabled && styles.chipDisabled,
              ]}
            >
              <Text
                style={[styles.chipText, isSelected && styles.chipTextSelected]}
                numberOfLines={1}
              >
                {label}
              </Text>
              <View
                style={[
                  styles.countBadge,
                  isSelected && styles.countBadgeSelected,
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    isSelected && styles.countTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  {count}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.md,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: 2,
    paddingRight: SPACING.sm,
  },
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.sm,
    paddingVertical: SPACING.xs + 2,
  },
  chipSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  chipPressed: {
    backgroundColor: COLORS.surfacePressed,
  },
  chipSelectedPressed: {
    backgroundColor: COLORS.accentPressed,
  },
  chipDisabled: {
    opacity: 0.6,
  },
  chipText: {
    ...TYPOGRAPHY.caption,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  chipTextSelected: {
    color: COLORS.onAccent,
  },
  countBadge: {
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  countText: {
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  countTextSelected: {
    color: COLORS.onAccent,
  },
});
