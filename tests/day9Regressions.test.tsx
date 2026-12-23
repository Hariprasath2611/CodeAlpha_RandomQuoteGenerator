import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppContent } from '../App';
import { CategoryBadge } from '../src/components/CategoryBadge';
import { QuoteActionBar } from '../src/components/QuoteActionBar';
import { QuoteCard } from '../src/components/QuoteCard';
import { APP_STRINGS } from '../src/constants/strings';
import { FavoritesProvider } from '../src/features/favorites/FavoritesContext';
import { FavoritesScreen } from '../src/features/favorites/FavoritesScreen';
import { FAVORITES_STORAGE_KEY } from '../src/features/favorites/favoritesStorage';
import { QuoteScreen } from '../src/features/quotes/QuoteScreen';
import { useQuoteGenerator } from '../src/hooks/useQuoteGenerator';
import type { FavoritesStorageDriver } from '../src/types/favorite';
import type { Quote } from '../src/types/quote';

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

const QUOTE_ONE: Quote = {
  id: 'reg-1',
  text: 'Action is the foundational key to all success.',
  author: 'Pablo Picasso',
  category: 'Motivation',
};

const QUOTE_TWO: Quote = {
  id: 'reg-2',
  text: 'Happiness depends upon ourselves.',
  author: 'Aristotle',
  category: 'Life',
};

function createControlledDriver() {
  const store = new Map<string, string>();
  let failRead = false;
  let failWrite = false;

  const driver: FavoritesStorageDriver = {
    getItem: jest.fn(async (key: string) => {
      if (failRead) {
        throw new Error('Temporary read failure');
      }
      return store.get(key) ?? null;
    }),
    setItem: jest.fn(async (key: string, value: string) => {
      if (failWrite) {
        throw new Error('Temporary write failure');
      }
      store.set(key, value);
    }),
  };

  return {
    driver,
    store,
    setFailRead: (value: boolean) => {
      failRead = value;
    },
    setFailWrite: (value: boolean) => {
      failWrite = value;
    },
  };
}

describe('Day 9 regression fixes', () => {
  it('retries saving in-memory favorites on WRITE_FAILED instead of wiping them', async () => {
    const controlled = createControlledDriver();

    await render(
      <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
        <FavoritesProvider storageDriver={controlled.driver}>
          <QuoteScreen
            generatorOptions={{
              loadQuotesFn: () => ({ ok: true, quotes: [QUOTE_ONE, QUOTE_TWO] }),
              random: () => 0,
            }}
          />
          <FavoritesScreen />
        </FavoritesProvider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('favorite-toggle-button')).not.toBeDisabled();
    });

    controlled.setFailWrite(true);
    await fireEvent.press(screen.getByTestId('favorite-toggle-button'));

    await waitFor(() => {
      expect(screen.getByTestId('favorites-storage-warning')).toBeTruthy();
      expect(screen.getByTestId('favorites-retry-button')).toHaveTextContent(
        APP_STRINGS.favoritesRetrySaveButton
      );
      expect(screen.getByTestId('favorite-card-reg-1')).toBeTruthy();
    });

    // Storage recovers — Retry Save must persist the unsaved favorite without wiping it
    controlled.setFailWrite(false);
    await fireEvent.press(screen.getByTestId('favorites-retry-button'));

    await waitFor(() => {
      expect(screen.queryByTestId('favorites-storage-warning')).toBeNull();
      expect(screen.getByTestId('favorite-card-reg-1')).toBeTruthy();
    });

    expect(controlled.store.get(FAVORITES_STORAGE_KEY)).toContain('reg-1');
  });

  it('retries hydration on READ_FAILED and loads saved favorites once storage recovers', async () => {
    const controlled = createControlledDriver();
    controlled.store.set(
      FAVORITES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        favorites: [{ ...QUOTE_TWO, savedAt: '2026-12-22T10:00:00.000Z' }],
      })
    );
    controlled.setFailRead(true);

    await render(
      <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
        <FavoritesProvider storageDriver={controlled.driver}>
          <FavoritesScreen />
        </FavoritesProvider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('favorites-storage-warning')).toBeTruthy();
      expect(screen.getByTestId('favorites-retry-button')).toHaveTextContent(
        APP_STRINGS.retryButton
      );
    });

    controlled.setFailRead(false);
    await fireEvent.press(screen.getByTestId('favorites-retry-button'));

    await waitFor(() => {
      expect(screen.queryByTestId('favorites-storage-warning')).toBeNull();
      expect(screen.getByTestId('favorite-card-reg-2')).toBeTruthy();
    });
  });

  it('handles Android back press on Favorites tab and hides QuoteScreen from accessibility tree', async () => {
    type BackHandlerFn = Parameters<typeof BackHandler.addEventListener>[1];
    let backCallback: BackHandlerFn | undefined;
    const removeMock = jest.fn();
    const backSpy = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_eventName, handler) => {
        backCallback = handler;
        return { remove: removeMock };
      });
    const fakeEvent = {} as Parameters<BackHandlerFn>[0];

    try {
      const { driver } = createControlledDriver();
      await render(
        <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
          <FavoritesProvider storageDriver={driver}>
            <AppContent />
          </FavoritesProvider>
        </SafeAreaProvider>
      );

      expect(screen.getByTestId('quotes-tab-wrapper')).toHaveProp(
        'accessibilityElementsHidden',
        false
      );
      expect(backCallback?.(fakeEvent)).toBe(false);

      await fireEvent.press(screen.getByTestId('tab-favorites'));

      const hiddenWrapper = screen.getByTestId('quotes-tab-wrapper', {
        includeHiddenElements: true,
      });
      expect(hiddenWrapper).toHaveProp('accessibilityElementsHidden', true);
      expect(hiddenWrapper).toHaveProp(
        'importantForAccessibility',
        'no-hide-descendants'
      );

      // Hardware back press should consume the event and return to Quotes tab
      let handled = false;
      await act(async () => {
        handled = Boolean(backCallback?.(fakeEvent));
      });
      expect(handled).toBe(true);
      expect(screen.getByTestId('quotes-tab-wrapper')).toHaveProp(
        'accessibilityElementsHidden',
        false
      );
    } finally {
      backSpy.mockRestore();
    }
  });

  it('clears stale copy feedback when navigating away and returning to the same quote', async () => {
    const copyFn = jest.fn().mockResolvedValue({ ok: true });
    const { driver } = createControlledDriver();

    await render(
      <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
        <FavoritesProvider storageDriver={driver}>
          <QuoteScreen
            generatorOptions={{
              loadQuotesFn: () => ({ ok: true, quotes: [QUOTE_ONE, QUOTE_TWO] }),
              random: () => 0,
            }}
            actionOptions={{ copyFn }}
          />
        </FavoritesProvider>
      </SafeAreaProvider>
    );

    await fireEvent.press(screen.getByTestId('copy-quote-button'));
    expect(screen.getByTestId('action-feedback')).toHaveTextContent(
      APP_STRINGS.copySuccessMessage
    );

    // Move to second quote, then back to first quote
    await fireEvent.press(screen.getByTestId('new-quote-button'));
    expect(screen.getByTestId('quote-text')).toHaveTextContent(QUOTE_TWO.text);
    expect(screen.queryByTestId('action-feedback')).toBeNull();

    await fireEvent.press(screen.getByTestId('new-quote-button'));
    expect(screen.getByTestId('quote-text')).toHaveTextContent(QUOTE_ONE.text);
    expect(screen.queryByTestId('action-feedback')).toBeNull();
  });

  it('catches synchronous loader exceptions cleanly on initialization and retry', async () => {
    let shouldThrow = true;
    const loader = () => {
      if (shouldThrow) {
        throw new Error('Unexpected loader crash');
      }
      return { ok: true as const, quotes: [QUOTE_ONE, QUOTE_TWO] };
    };

    const { result } = await renderHook(() =>
      useQuoteGenerator({ loadQuotesFn: loader, random: () => 0 })
    );

    expect(result.current.status).toBe('error');
    expect(result.current.error).toEqual({
      code: 'LOAD_FAILED',
      message: 'Unexpected loader crash',
    });

    shouldThrow = false;
    await act(async () => {
      result.current.retry();
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.currentQuote?.id).toBe('reg-1');
  });

  it('renders CategoryBadge, multi-line action feedback, and live-region quote text', async () => {
    const longError = APP_STRINGS.favoritesWriteErrorMessage;

    await render(
      <>
        <CategoryBadge category="Inspiration" testID="shared-badge" />
        <QuoteCard quote={QUOTE_ONE} />
        <QuoteActionBar
          onCopy={jest.fn()}
          onShare={jest.fn()}
          feedback={{ kind: 'error', message: longError }}
        />
      </>
    );

    expect(screen.getByTestId('shared-badge')).toHaveTextContent('Inspiration');
    expect(screen.getByTestId('quote-text')).toHaveProp(
      'accessibilityLiveRegion',
      'polite'
    );
    expect(screen.getByText(longError)).not.toHaveProp('numberOfLines', 1);
  });

  it('uses centralized APP_STRINGS.showAllCategoriesButton on empty category', async () => {
    const { driver } = createControlledDriver();

    await render(
      <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
        <FavoritesProvider storageDriver={driver}>
          <QuoteScreen
            generatorOptions={{
              loadQuotesFn: () => ({ ok: true, quotes: [QUOTE_ONE] }),
              random: () => 0,
            }}
          />
        </FavoritesProvider>
      </SafeAreaProvider>
    );

    await fireEvent.press(screen.getByTestId('filter-chip-Education'));
    expect(screen.getByTestId('retry-button')).toHaveTextContent(
      APP_STRINGS.showAllCategoriesButton
    );
  });
});
