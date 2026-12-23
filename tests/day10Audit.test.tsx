import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppErrorBoundary } from '../src/components/AppErrorBoundary';
import { BottomTabBar } from '../src/components/BottomTabBar';
import { APP_STRINGS } from '../src/constants/strings';
import { FavoritesProvider } from '../src/features/favorites/FavoritesContext';
import { FavoritesScreen } from '../src/features/favorites/FavoritesScreen';
import {
  FAVORITES_SCHEMA_VERSION,
  FAVORITES_STORAGE_KEY,
  parseFavoritesPayload,
} from '../src/features/favorites/favoritesStorage';
import { loadQuotes } from '../src/features/quotes/quoteService';
import type { FavoritesStorageDriver } from '../src/types/favorite';
import type { Quote } from '../src/types/quote';
import { getErrorMessage } from '../src/utils/errorMessage';
import { copyQuoteToClipboard, shareQuote } from '../src/utils/quoteActions';

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

const VALID_QUOTE: Quote = {
  id: 'audit-1',
  text: 'Simplicity is the ultimate sophistication.',
  author: 'Leonardo da Vinci',
  category: 'Life',
};

describe('Day 10 audit improvements', () => {
  it('extracts trimmed error messages and falls back safely', () => {
    expect(getErrorMessage(new Error('  Boom  '), 'fallback')).toBe('Boom');
    expect(getErrorMessage(new Error('   '), 'fallback')).toBe('fallback');
    expect(getErrorMessage('string error', 'fallback')).toBe('fallback');
    expect(getErrorMessage(null, 'fallback')).toBe('fallback');
    expect(getErrorMessage(undefined, 'fallback')).toBe('fallback');
  });

  it('catches render crashes in AppErrorBoundary and recovers on retry', async () => {
    let shouldCrash = true;
    const onError = jest.fn();
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    function CrashableChild() {
      if (shouldCrash) {
        throw new Error('Render crash');
      }
      return <Text testID="recovered-child">Healthy UI</Text>;
    }

    try {
      await render(
        <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
          <AppErrorBoundary onError={onError}>
            <CrashableChild />
          </AppErrorBoundary>
        </SafeAreaProvider>
      );

      expect(screen.getByTestId('app-error-boundary')).toBeTruthy();
      expect(screen.getByText(APP_STRINGS.errorBoundaryTitle)).toBeTruthy();
      expect(screen.getByText(APP_STRINGS.errorBoundaryMessage)).toBeTruthy();
      expect(onError).toHaveBeenCalledTimes(1);

      shouldCrash = false;
      await fireEvent.press(screen.getByTestId('retry-button'));

      expect(screen.getByTestId('recovered-child')).toHaveTextContent(
        'Healthy UI'
      );
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it('allows dismissing partial-recovery CORRUPTED_DATA warning while keeping valid favorites', async () => {
    const partialPayload = JSON.stringify({
      version: FAVORITES_SCHEMA_VERSION,
      favorites: [
        { ...VALID_QUOTE, savedAt: '2026-12-22T10:00:00.000Z' },
        { id: 'bad', text: '', author: 'Invalid', category: 'Life', savedAt: 'x' },
      ],
    });

    const driver: FavoritesStorageDriver = {
      getItem: jest.fn(async (key: string) =>
        key === FAVORITES_STORAGE_KEY ? partialPayload : null
      ),
      setItem: jest.fn(async () => undefined),
    };

    await render(
      <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
        <FavoritesProvider storageDriver={driver}>
          <FavoritesScreen />
        </FavoritesProvider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('favorites-storage-warning')).toBeTruthy();
      expect(screen.getByTestId('favorites-retry-button')).toHaveTextContent(
        APP_STRINGS.dismissWarningButton
      );
      expect(screen.getByTestId('favorite-card-audit-1')).toBeTruthy();
    });

    await fireEvent.press(screen.getByTestId('favorites-retry-button'));

    expect(screen.queryByTestId('favorites-storage-warning')).toBeNull();
    expect(screen.getByTestId('favorite-card-audit-1')).toBeTruthy();
  });

  it('uses centralized APP_STRINGS fallback error messages across services', async () => {
    const invalidQuotes = loadQuotes(null as unknown as readonly Quote[]);
    expect(invalidQuotes.ok).toBe(false);
    if (!invalidQuotes.ok) {
      expect(invalidQuotes.error.message).toBe(APP_STRINGS.invalidCollectionError);
    }

    const corrupted = parseFavoritesPayload('{invalid');
    expect(corrupted.ok).toBe(false);
    if (!corrupted.ok) {
      expect(corrupted.error.message).toBe(APP_STRINGS.corruptedFavoritesReadError);
    }

    const wrongVersion = parseFavoritesPayload(
      JSON.stringify({ version: 2, favorites: [] })
    );
    expect(wrongVersion.ok).toBe(false);
    if (!wrongVersion.ok) {
      expect(wrongVersion.error.message).toBe(
        APP_STRINGS.unsupportedFavoritesVersionError
      );
    }

    const copyFail = await copyQuoteToClipboard(VALID_QUOTE, async () => false);
    expect(copyFail).toEqual({
      ok: false,
      errorMessage: APP_STRINGS.clipboardFallbackError,
    });

    const shareFail = await shareQuote(VALID_QUOTE, async () => {
      throw 'non-error';
    });
    expect(shareFail).toEqual({
      status: 'error',
      errorMessage: APP_STRINGS.shareFallbackError,
    });
  });

  it('keeps BottomTabBar labels and high-count badge single-line', async () => {
    await render(
      <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
        <BottomTabBar
          activeTab="quotes"
          favoritesCount={99}
          onSelectTab={jest.fn()}
        />
      </SafeAreaProvider>
    );

    expect(screen.getByText(APP_STRINGS.quotesTabLabel)).toHaveProp(
      'numberOfLines',
      1
    );
    expect(screen.getByText(APP_STRINGS.favoritesTabLabel)).toHaveProp(
      'numberOfLines',
      1
    );
    expect(screen.getByText('99')).toHaveProp('numberOfLines', 1);
  });
});
