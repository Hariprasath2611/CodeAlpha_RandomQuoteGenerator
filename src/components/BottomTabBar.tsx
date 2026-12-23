import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { APP_STRINGS } from '../constants/strings';
import { COLORS, LAYOUT, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import type { AppTab } from '../types/favorite';

export interface BottomTabBarProps {
  readonly activeTab: AppTab;
  readonly favoritesCount: number;
  readonly onSelectTab: (tab: AppTab) => void;
}

export function BottomTabBar({
  activeTab,
  favoritesCount,
  onSelectTab,
}: BottomTabBarProps): React.JSX.Element {
  const isQuotesActive = activeTab === 'quotes';
  const isFavoritesActive = activeTab === 'favorites';

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
      <View
        style={styles.bar}
        accessibilityRole="tablist"
        testID="bottom-tab-bar"
      >
        <Pressable
          onPress={() => onSelectTab('quotes')}
          testID="tab-quotes"
          accessibilityRole="tab"
          accessibilityState={{ selected: isQuotesActive }}
          accessibilityLabel={APP_STRINGS.a11y.quotesTabLabel}
          accessibilityHint={APP_STRINGS.a11y.quotesTabHint}
          android_ripple={{ color: COLORS.surfacePressed }}
          style={({ pressed }) => [
            styles.tab,
            isQuotesActive && styles.tabActive,
            pressed && styles.tabPressed,
          ]}
        >
          <Text
            style={[styles.tabLabel, isQuotesActive && styles.tabLabelActive]}
            numberOfLines={1}
          >
            {APP_STRINGS.quotesTabLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onSelectTab('favorites')}
          testID="tab-favorites"
          accessibilityRole="tab"
          accessibilityState={{ selected: isFavoritesActive }}
          accessibilityLabel={APP_STRINGS.a11y.favoritesTabLabel(favoritesCount)}
          accessibilityHint={APP_STRINGS.a11y.favoritesTabHint}
          android_ripple={{ color: COLORS.surfacePressed }}
          style={({ pressed }) => [
            styles.tab,
            isFavoritesActive && styles.tabActive,
            pressed && styles.tabPressed,
          ]}
        >
          <Text
            style={[
              styles.tabLabel,
              isFavoritesActive && styles.tabLabelActive,
            ]}
            numberOfLines={1}
          >
            {APP_STRINGS.favoritesTabLabel}
          </Text>
          {favoritesCount > 0 ? (
            <View
              style={[
                styles.badge,
                isFavoritesActive && styles.badgeActive,
              ]}
              testID="favorites-tab-badge"
            >
              <Text
                style={[
                  styles.badgeText,
                  isFavoritesActive && styles.badgeTextActive,
                ]}
                numberOfLines={1}
              >
                {favoritesCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    maxWidth: LAYOUT.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
  },
  tabActive: {
    backgroundColor: COLORS.accentTint,
  },
  tabPressed: {
    opacity: 0.85,
  },
  tabLabel: {
    ...TYPOGRAPHY.author,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  tabLabelActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  badge: {
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActive: {
    backgroundColor: COLORS.accent,
  },
  badgeText: {
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  badgeTextActive: {
    color: COLORS.onAccent,
  },
});
