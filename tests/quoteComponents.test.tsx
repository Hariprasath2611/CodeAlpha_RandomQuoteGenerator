import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CategoryFilterBar } from '../src/components/CategoryFilterBar';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { QuoteActionBar } from '../src/components/QuoteActionBar';
import { QuoteCard } from '../src/components/QuoteCard';
import { StateView } from '../src/components/StateView';
import { APP_STRINGS } from '../src/constants/strings';
import { TYPOGRAPHY } from '../src/constants/theme';
import { FavoritesProvider } from '../src/features/favorites/FavoritesContext';
import { QuoteScreen } from '../src/features/quotes/QuoteScreen';
import type { FavoritesStorageDriver } from '../src/types/favorite';
import type { Quote, QuoteLoadResult } from '../src/types/quote';

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

function createTestStorageDriver(): FavoritesStorageDriver {
  const store = new Map<string, string>();
  return {
    getItem: async (key) => store.get(key) ?? null,
    setItem: async (key, value) => {
      store.set(key, value);
    },
  };
}

const SHORT_QUOTE: Quote = {
  id: 'ui-1',
  text: 'Simplicity is the ultimate sophistication.',
  author: 'Leonardo da Vinci',
  category: 'Life',
};

const LONG_QUOTE: Quote = {
  id: 'ui-2',
  text: 'It is not the critic who counts; not the one who points out how the strong person stumbles. The credit belongs to the one who is actually in the arena, whose face is marred by dust and sweat and blood; who strives valiantly, who errs, and comes short again and again.',
  author: 'Theodore Roosevelt',
  category: 'Motivation',
};

const EDU_QUOTE: Quote = {
  id: 'ui-3',
  text: 'Curiosity is the wick in the candle of learning.',
  author: 'William Arthur Ward',
  category: 'Education',
};

async function renderWithSafeArea(ui: React.ReactElement) {
  return render(
    <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
      <FavoritesProvider storageDriver={createTestStorageDriver()}>
        {ui}
      </FavoritesProvider>
    </SafeAreaProvider>
  );
}

describe('Quote UI components', () => {
  it('renders quote text, author, category, and accessibility label in QuoteCard', async () => {
    await render(<QuoteCard quote={SHORT_QUOTE} />);

    expect(screen.getByTestId('quote-text')).toHaveTextContent(SHORT_QUOTE.text);
    expect(screen.getByTestId('quote-author')).toHaveTextContent(
      `— ${SHORT_QUOTE.author}`
    );
    expect(screen.getByTestId('quote-category')).toHaveTextContent(SHORT_QUOTE.category);
    expect(screen.getByTestId('quote-card')).toHaveProp(
      'accessibilityLabel',
      APP_STRINGS.a11y.quoteCardLabel(SHORT_QUOTE.text, SHORT_QUOTE.author)
    );
  });

  it('renders long quotes cleanly using compact typography', async () => {
    await render(<QuoteCard quote={LONG_QUOTE} />);

    const quoteText = screen.getByTestId('quote-text');
    expect(quoteText).toHaveTextContent(LONG_QUOTE.text);
    expect(quoteText).toHaveStyle({ fontSize: TYPOGRAPHY.quoteCompact.fontSize });
  });

  it('fires onPress and exposes accessible properties in PrimaryButton', async () => {
    const onPress = jest.fn();
    await render(
      <PrimaryButton
        label="New Quote"
        onPress={onPress}
        accessibilityLabel="Show a new random quote"
        accessibilityHint="Loads another quote"
        testID="action-btn"
      />
    );

    const button = screen.getByTestId('action-btn');
    expect(button).toHaveProp('accessibilityRole', 'button');
    expect(button).toHaveProp('accessibilityLabel', 'Show a new random quote');
    expect(button).toHaveProp('accessibilityHint', 'Loads another quote');

    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders category filter chips with counts and selected state', async () => {
    const onSelectFilter = jest.fn();
    await render(
      <CategoryFilterBar
        selectedFilter="Education"
        categoryCounts={{
          All: 3,
          Motivation: 1,
          Education: 1,
          Inspiration: 0,
          Life: 1,
        }}
        onSelectFilter={onSelectFilter}
      />
    );

    expect(screen.getByTestId('filter-chip-Education')).toHaveProp(
      'accessibilityState',
      { selected: true, disabled: false }
    );
    expect(screen.getByTestId('filter-chip-All')).toHaveProp('accessibilityState', {
      selected: false,
      disabled: false,
    });

    await fireEvent.press(screen.getByTestId('filter-chip-Motivation'));
    expect(onSelectFilter).toHaveBeenCalledWith('Motivation');
  });

  it('renders copy and share actions with feedback banner in QuoteActionBar', async () => {
    const onCopy = jest.fn();
    const onShare = jest.fn();

    await render(
      <QuoteActionBar
        onCopy={onCopy}
        onShare={onShare}
        didCopy
        feedback={{ kind: 'success', message: APP_STRINGS.copySuccessMessage }}
      />
    );

    const copyBtn = screen.getByTestId('copy-quote-button');
    const shareBtn = screen.getByTestId('share-quote-button');

    expect(copyBtn).toHaveProp('accessibilityRole', 'button');
    expect(shareBtn).toHaveProp('accessibilityRole', 'button');
    expect(screen.getByTestId('action-feedback')).toHaveTextContent(
      APP_STRINGS.copySuccessMessage
    );

    await fireEvent.press(copyBtn);
    await fireEvent.press(shareBtn);

    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(onShare).toHaveBeenCalledTimes(1);
  });

  it('renders loading, empty, and error states cleanly in StateView', async () => {
    const onRetry = jest.fn();

    const { rerender } = await render(<StateView variant="loading" />);
    expect(screen.getByTestId('state-view-loading')).toBeTruthy();
    expect(screen.getByTestId('loading-indicator')).toBeTruthy();

    await rerender(<StateView variant="empty" />);
    expect(screen.getByTestId('state-view-empty')).toBeTruthy();
    expect(screen.getByText(APP_STRINGS.emptyTitle)).toBeTruthy();

    await rerender(
      <StateView variant="error" message="Failed to load." onRetry={onRetry} />
    );
    expect(screen.getByTestId('state-view-error')).toHaveProp(
      'accessibilityRole',
      'alert'
    );
    expect(screen.getByText('Failed to load.')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('retry-button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('QuoteScreen integration', () => {
  it('shows a quote immediately and updates to a different quote on button press', async () => {
    const quotes: readonly Quote[] = [SHORT_QUOTE, LONG_QUOTE];

    await renderWithSafeArea(
      <QuoteScreen
        generatorOptions={{
          loadQuotesFn: () => ({ ok: true, quotes }),
          random: () => 0,
        }}
      />
    );

    expect(screen.getByTestId('quote-text')).toHaveTextContent(SHORT_QUOTE.text);
    expect(screen.getByTestId('quote-counter')).toHaveTextContent('1 / 2');

    await fireEvent.press(screen.getByTestId('new-quote-button'));

    expect(screen.getByTestId('quote-text')).toHaveTextContent(LONG_QUOTE.text);
    expect(screen.getByTestId('quote-author')).toHaveTextContent(
      `— ${LONG_QUOTE.author}`
    );
    expect(screen.getByTestId('quote-counter')).toHaveTextContent('2 / 2');
  });

  it('filters quotes by category chip and handles empty category recovery', async () => {
    const quotes: readonly Quote[] = [SHORT_QUOTE, LONG_QUOTE, EDU_QUOTE];

    await renderWithSafeArea(
      <QuoteScreen
        generatorOptions={{
          loadQuotesFn: () => ({ ok: true, quotes }),
          random: () => 0,
        }}
      />
    );

    expect(screen.getByTestId('quote-counter')).toHaveTextContent('1 / 3');

    await fireEvent.press(screen.getByTestId('filter-chip-Education'));

    expect(screen.getByTestId('quote-category')).toHaveTextContent('Education');
    expect(screen.getByTestId('quote-text')).toHaveTextContent(EDU_QUOTE.text);
    expect(screen.getByTestId('quote-counter')).toHaveTextContent('1 / 1');
    expect(screen.getByTestId('new-quote-button')).toBeDisabled();

    await fireEvent.press(screen.getByTestId('filter-chip-Inspiration'));

    expect(screen.getByTestId('state-view-empty')).toBeTruthy();
    expect(screen.getByText('No Inspiration quotes')).toBeTruthy();
    expect(screen.getByTestId('copy-quote-button')).toBeDisabled();
    expect(screen.getByTestId('share-quote-button')).toBeDisabled();

    await fireEvent.press(screen.getByTestId('retry-button'));

    expect(screen.getByTestId('quote-card')).toBeTruthy();
    expect(screen.getByTestId('quote-counter')).toHaveTextContent('1 / 3');
  });

  it('copies and shares the displayed quote with clear feedback', async () => {
    const copyFn = jest.fn().mockResolvedValue({ ok: true });
    const shareFn = jest.fn().mockResolvedValue({ status: 'dismissed' });

    await renderWithSafeArea(
      <QuoteScreen
        generatorOptions={{
          loadQuotesFn: () => ({ ok: true, quotes: [SHORT_QUOTE, LONG_QUOTE] }),
          random: () => 0,
        }}
        actionOptions={{ copyFn, shareFn }}
      />
    );

    await fireEvent.press(screen.getByTestId('copy-quote-button'));
    expect(copyFn).toHaveBeenCalledWith(SHORT_QUOTE);
    expect(screen.getByTestId('action-feedback')).toHaveTextContent(
      APP_STRINGS.copySuccessMessage
    );

    await fireEvent.press(screen.getByTestId('share-quote-button'));
    expect(shareFn).toHaveBeenCalledWith(SHORT_QUOTE);
    expect(screen.getByTestId('action-feedback')).toHaveTextContent(
      APP_STRINGS.shareDismissedMessage
    );
  });

  it('displays empty state when no quotes are available', async () => {
    await renderWithSafeArea(
      <QuoteScreen
        generatorOptions={{
          loadQuotesFn: () => ({ ok: true, quotes: [] }),
        }}
      />
    );

    expect(screen.getByTestId('state-view-empty')).toBeTruthy();
    expect(screen.getByTestId('new-quote-button')).toBeDisabled();
    expect(screen.getByTestId('copy-quote-button')).toBeDisabled();
    expect(screen.getByTestId('share-quote-button')).toBeDisabled();
  });

  it('displays error state and recovers when retry is pressed', async () => {
    let shouldFail = true;
    const loader = (): QuoteLoadResult => {
      if (shouldFail) {
        return {
          ok: false,
          error: { code: 'LOAD_FAILED', message: 'Offline error' },
        };
      }
      return { ok: true, quotes: [SHORT_QUOTE, LONG_QUOTE] };
    };

    await renderWithSafeArea(
      <QuoteScreen
        generatorOptions={{
          loadQuotesFn: loader,
          random: () => 0,
        }}
      />
    );

    expect(screen.getByTestId('state-view-error')).toBeTruthy();
    expect(screen.getByText('Offline error')).toBeTruthy();

    shouldFail = false;
    await fireEvent.press(screen.getByTestId('retry-button'));

    expect(screen.getByTestId('quote-card')).toBeTruthy();
    expect(screen.getByTestId('quote-text')).toHaveTextContent(SHORT_QUOTE.text);
  });
});
