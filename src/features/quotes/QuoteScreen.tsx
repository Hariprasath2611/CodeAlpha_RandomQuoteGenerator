import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryFilterBar } from '../../components/CategoryFilterBar';
import { PrimaryButton } from '../../components/PrimaryButton';
import { QuoteActionBar } from '../../components/QuoteActionBar';
import { QuoteCard } from '../../components/QuoteCard';
import { ScreenHeader } from '../../components/ScreenHeader';
import { StateView } from '../../components/StateView';
import { APP_STRINGS } from '../../constants/strings';
import { COLORS, LAYOUT, SPACING, TYPOGRAPHY } from '../../constants/theme';
import {
  useQuoteActions,
  type UseQuoteActionsOptions,
} from '../../hooks/useQuoteActions';
import {
  useQuoteGenerator,
  type UseQuoteGeneratorOptions,
} from '../../hooks/useQuoteGenerator';
import { ALL_CATEGORIES } from '../../types/quote';
import { useFavorites } from '../favorites/FavoritesContext';

export interface QuoteScreenProps {
  readonly generatorOptions?: UseQuoteGeneratorOptions;
  readonly actionOptions?: Omit<UseQuoteActionsOptions, 'quoteId'>;
  readonly includeBottomInset?: boolean;
}

export function QuoteScreen({
  generatorOptions,
  actionOptions,
  includeBottomInset = true,
}: QuoteScreenProps): React.JSX.Element {
  const {
    status,
    currentQuote,
    error,
    totalQuotes,
    allQuotesCount,
    viewedCount,
    selectedFilter,
    categoryCounts,
    canRequestNext,
    isLoading,
    selectFilter,
    showNextQuote,
    retry,
  } = useQuoteGenerator(generatorOptions);

  const {
    isFavorite,
    isHydrated,
    error: favoritesError,
    toggleFavorite,
  } = useFavorites();

  const {
    isCopying,
    isSharing,
    feedback,
    didCopyCurrentQuote,
    copyQuote,
    shareCurrentQuote,
    clearFeedback,
  } = useQuoteActions({
    ...actionOptions,
    quoteId: currentQuote?.id ?? null,
  });

  const handleSelectFilter = useCallback(
    (filter: Parameters<typeof selectFilter>[0]) => {
      clearFeedback();
      selectFilter(filter);
    },
    [clearFeedback, selectFilter]
  );

  const handleNextQuote = useCallback(() => {
    clearFeedback();
    showNextQuote();
  }, [clearFeedback, showNextQuote]);

  const handleCopy = useCallback(() => {
    if (currentQuote !== null) {
      void copyQuote(currentQuote);
    }
  }, [copyQuote, currentQuote]);

  const handleShare = useCallback(() => {
    if (currentQuote !== null) {
      void shareCurrentQuote(currentQuote);
    }
  }, [currentQuote, shareCurrentQuote]);

  const handleToggleFavorite = useCallback(() => {
    if (currentQuote !== null) {
      void toggleFavorite(currentQuote);
    }
  }, [currentQuote, toggleFavorite]);

  const handleShowAll = useCallback(() => {
    selectFilter(ALL_CATEGORIES);
  }, [selectFilter]);

  const currentIsFavorite = isFavorite(currentQuote?.id ?? null);

  const renderContent = (): React.JSX.Element => {
    if (status === 'loading') {
      return <StateView variant="loading" />;
    }

    if (status === 'error') {
      return (
        <StateView
          variant="error"
          message={error?.message ?? APP_STRINGS.errorFallbackMessage}
          onRetry={retry}
        />
      );
    }

    if (status === 'empty' || currentQuote === null) {
      const isFilteredEmpty =
        selectedFilter !== ALL_CATEGORIES && allQuotesCount > 0;

      return (
        <StateView
          variant="empty"
          title={
            isFilteredEmpty
              ? APP_STRINGS.emptyCategoryTitle(selectedFilter)
              : undefined
          }
          message={
            isFilteredEmpty
              ? APP_STRINGS.emptyCategoryMessage(selectedFilter)
              : undefined
          }
          retryLabel={
            isFilteredEmpty
              ? APP_STRINGS.showAllCategoriesButton
              : APP_STRINGS.retryButton
          }
          onRetry={isFilteredEmpty ? handleShowAll : retry}
        />
      );
    }

    return (
      <QuoteCard
        quote={currentQuote}
        isFavorite={currentIsFavorite}
        onToggleFavorite={handleToggleFavorite}
        favoriteDisabled={!isHydrated}
      />
    );
  };

  const hintText =
    status === 'ready' && totalQuotes === 1
      ? APP_STRINGS.singleQuoteHint
      : APP_STRINGS.footerHint;

  const edges = includeBottomInset
    ? (['top', 'right', 'bottom', 'left'] as const)
    : (['top', 'right', 'left'] as const);

  const effectiveFeedback =
    feedback ??
    (favoritesError?.code === 'WRITE_FAILED'
      ? { kind: 'error' as const, message: favoritesError.message }
      : null);

  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <View style={styles.container}>
        <ScreenHeader
          viewedCount={viewedCount}
          totalQuotes={totalQuotes}
          activeFilter={selectedFilter}
        />

        <CategoryFilterBar
          selectedFilter={selectedFilter}
          categoryCounts={categoryCounts}
          onSelectFilter={handleSelectFilter}
          disabled={isLoading || status === 'error'}
        />

        <View style={styles.contentArea}>{renderContent()}</View>

        <View style={styles.actionArea}>
          <QuoteActionBar
            onCopy={handleCopy}
            onShare={handleShare}
            disabled={status !== 'ready' || currentQuote === null}
            isCopying={isCopying}
            isSharing={isSharing}
            didCopy={didCopyCurrentQuote}
            feedback={effectiveFeedback}
          />

          <PrimaryButton
            label={APP_STRINGS.newQuoteButton}
            onPress={handleNextQuote}
            disabled={!canRequestNext}
            accessibilityLabel={APP_STRINGS.a11y.newQuoteLabel}
            accessibilityHint={APP_STRINGS.a11y.newQuoteHint}
            testID="new-quote-button"
          />
          {status === 'ready' ? (
            <Text style={styles.hintText}>{hintText}</Text>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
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
  contentArea: {
    flex: 1,
    justifyContent: 'center',
  },
  actionArea: {
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  hintText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
