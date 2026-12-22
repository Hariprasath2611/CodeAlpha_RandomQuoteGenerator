import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { QuoteCard } from '../src/components/QuoteCard';
import { StateView } from '../src/components/StateView';
import { APP_STRINGS } from '../src/constants/strings';
import { TYPOGRAPHY } from '../src/constants/theme';
import { QuoteScreen } from '../src/features/quotes/QuoteScreen';
import type { Quote, QuoteLoadResult } from '../src/types/quote';

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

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

async function renderWithSafeArea(ui: React.ReactElement) {
  return render(
    <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>{ui}</SafeAreaProvider>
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
