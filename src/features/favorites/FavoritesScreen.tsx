import React, { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FavoriteQuoteCard } from '../../components/FavoriteQuoteCard';
import { ScreenHeader } from '../../components/ScreenHeader';
import { StateView } from '../../components/StateView';
import { APP_STRINGS } from '../../constants/strings';
import { COLORS, LAYOUT, RADII, SPACING, TYPOGRAPHY } from '../../constants/theme';
import type { FavoriteQuote } from '../../types/favorite';
import { useFavorites } from './FavoritesContext';

export interface FavoritesScreenProps {
  readonly onBrowseQuotes?: () => void;
  readonly includeBottomInset?: boolean;
}

export function FavoritesScreen({
  onBrowseQuotes,
  includeBottomInset = false,
}: FavoritesScreenProps): React.JSX.Element {
  const {
    favorites,
    favoritesCount,
    isLoading,
    error,
    removeFavorite,
    retryHydration,
    retrySave,
    clearError,
  } = useFavorites();

  const isWriteError = error?.code === 'WRITE_FAILED';
  const isDismissibleWarning =
    error?.code === 'CORRUPTED_DATA' && favoritesCount > 0;

  const handleWarningAction = useCallback(() => {
    if (isWriteError) {
      void retrySave();
    } else if (isDismissibleWarning) {
      clearError();
    } else {
      void retryHydration();
    }
  }, [clearError, isDismissibleWarning, isWriteError, retryHydration, retrySave]);

  const handleRemove = useCallback(
    (quoteId: string) => {
      void removeFavorite(quoteId);
    },
    [removeFavorite]
  );

  const renderItem = useCallback<ListRenderItem<FavoriteQuote>>(
    ({ item }) => <FavoriteQuoteCard quote={item} onRemove={handleRemove} />,
    [handleRemove]
  );

  const keyExtractor = useCallback((item: FavoriteQuote) => item.id, []);

  const edges = includeBottomInset
    ? (['top', 'right', 'bottom', 'left'] as const)
    : (['top', 'right', 'left'] as const);

  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <View style={styles.container} testID="favorites-screen">
        <ScreenHeader
          title={APP_STRINGS.favoritesScreenTitle}
          subtitle={APP_STRINGS.favoritesScreenSubtitle}
          counterText={favoritesCount > 0 ? `${favoritesCount} saved` : undefined}
          counterAccessibilityLabel={APP_STRINGS.a11y.favoritesCounter(
            favoritesCount
          )}
        />

        {error ? (
          <View
            style={styles.warningBanner}
            accessibilityRole="alert"
            testID="favorites-storage-warning"
          >
            <View style={styles.warningTextGroup}>
              <Text style={styles.warningTitle}>
                {APP_STRINGS.favoritesStorageWarningTitle}
              </Text>
              <Text style={styles.warningMessage}>{error.message}</Text>
            </View>
            <Pressable
              onPress={handleWarningAction}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={
                isWriteError
                  ? APP_STRINGS.a11y.retrySaveLabel
                  : isDismissibleWarning
                    ? APP_STRINGS.a11y.dismissWarningLabel
                    : APP_STRINGS.a11y.retryLabel
              }
              accessibilityHint={
                isWriteError
                  ? APP_STRINGS.a11y.retrySaveHint
                  : isDismissibleWarning
                    ? APP_STRINGS.a11y.dismissWarningHint
                    : APP_STRINGS.a11y.retryHint
              }
              style={({ pressed }) => [
                styles.warningRetryButton,
                pressed && styles.warningRetryButtonPressed,
              ]}
              testID="favorites-retry-button"
            >
              <Text style={styles.warningRetryText}>
                {isWriteError
                  ? APP_STRINGS.favoritesRetrySaveButton
                  : isDismissibleWarning
                    ? APP_STRINGS.dismissWarningButton
                    : APP_STRINGS.retryButton}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading ? (
          <StateView
            variant="loading"
            title={APP_STRINGS.favoritesLoadingTitle}
            message={APP_STRINGS.favoritesLoadingMessage}
          />
        ) : favorites.length === 0 ? (
          <StateView
            variant="empty"
            title={APP_STRINGS.favoritesEmptyTitle}
            message={APP_STRINGS.favoritesEmptyMessage}
            retryLabel={
              onBrowseQuotes ? APP_STRINGS.browseQuotesButton : undefined
            }
            onRetry={onBrowseQuotes}
          />
        ) : (
          <FlatList
            data={favorites}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={ItemSeparator}
            showsVerticalScrollIndicator={false}
            testID="favorites-list"
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function ItemSeparator(): React.JSX.Element {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.errorTint,
    borderColor: COLORS.error,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  warningTextGroup: {
    flex: 1,
    gap: 2,
  },
  warningTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.error,
  },
  warningMessage: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  warningRetryButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  warningRetryButtonPressed: {
    backgroundColor: COLORS.errorTint,
  },
  warningRetryText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.error,
  },
  listContent: {
    paddingBottom: SPACING.lg,
  },
  separator: {
    height: SPACING.md,
  },
});
