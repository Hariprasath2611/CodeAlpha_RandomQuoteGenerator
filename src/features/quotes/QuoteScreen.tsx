import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '../../components/PrimaryButton';
import { QuoteCard } from '../../components/QuoteCard';
import { ScreenHeader } from '../../components/ScreenHeader';
import { StateView } from '../../components/StateView';
import { APP_STRINGS } from '../../constants/strings';
import { COLORS, LAYOUT, SPACING, TYPOGRAPHY } from '../../constants/theme';
import {
  useQuoteGenerator,
  type UseQuoteGeneratorOptions,
} from '../../hooks/useQuoteGenerator';

export interface QuoteScreenProps {
  readonly generatorOptions?: UseQuoteGeneratorOptions;
}

export function QuoteScreen({ generatorOptions }: QuoteScreenProps): React.JSX.Element {
  const {
    status,
    currentQuote,
    error,
    totalQuotes,
    viewedCount,
    canRequestNext,
    showNextQuote,
    retry,
  } = useQuoteGenerator(generatorOptions);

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
      return <StateView variant="empty" onRetry={retry} />;
    }

    return <QuoteCard quote={currentQuote} />;
  };

  const hintText =
    status === 'ready' && totalQuotes === 1
      ? APP_STRINGS.singleQuoteHint
      : APP_STRINGS.footerHint;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
      <View style={styles.container}>
        <ScreenHeader viewedCount={viewedCount} totalQuotes={totalQuotes} />

        <View style={styles.contentArea}>{renderContent()}</View>

        <View style={styles.actionArea}>
          <PrimaryButton
            label={APP_STRINGS.newQuoteButton}
            onPress={showNextQuote}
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
    paddingBottom: SPACING.xl,
  },
  contentArea: {
    flex: 1,
    justifyContent: 'center',
  },
  actionArea: {
    paddingTop: SPACING.xl,
    gap: SPACING.sm + 2,
  },
  hintText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
