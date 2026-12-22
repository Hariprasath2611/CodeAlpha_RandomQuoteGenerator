import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomTabBar } from '../src/components/BottomTabBar';
import { APP_STRINGS } from '../src/constants/strings';
import {
  FavoritesProvider,
  useFavorites,
} from '../src/features/favorites/FavoritesContext';
import { FavoritesScreen } from '../src/features/favorites/FavoritesScreen';
import { FAVORITES_STORAGE_KEY } from '../src/features/favorites/favoritesStorage';
import { QuoteScreen } from '../src/features/quotes/QuoteScreen';
import type {
  AppTab,
  FavoritesStorageDriver,
} from '../src/types/favorite';
import type { Quote } from '../src/types/quote';

const INITIAL_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

const TEST_QUOTES: readonly Quote[] = [
  {
    id: 'sync-1',
    text: 'Start where you are. Use what you have. Do what you can.',
    author: 'Arthur Ashe',
    category: 'Motivation',
  },
  {
    id: 'sync-2',
    text: 'Happiness depends upon ourselves.',
    author: 'Aristotle',
    category: 'Life',
  },
];

function createMemoryDriver(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  const driver: FavoritesStorageDriver = {
    getItem: jest.fn(async (key: string) => store.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
  };
  return { driver, store };
}

function TestAppShell({
  storageDriver,
}: {
  readonly storageDriver: FavoritesStorageDriver;
}): React.JSX.Element {
  return (
    <SafeAreaProvider initialMetrics={INITIAL_SAFE_AREA_METRICS}>
      <FavoritesProvider storageDriver={storageDriver}>
        <TestAppContent />
      </FavoritesProvider>
    </SafeAreaProvider>
  );
}

function TestAppContent(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<AppTab>('quotes');
  const { favoritesCount } = useFavorites();

  return (
    <View style={{ flex: 1 }}>
      <View style={activeTab !== 'quotes' ? { display: 'none' } : { flex: 1 }}>
        <QuoteScreen
          includeBottomInset={false}
          generatorOptions={{
            loadQuotesFn: () => ({ ok: true, quotes: TEST_QUOTES }),
            random: () => 0,
          }}
        />
      </View>
      {activeTab === 'favorites' ? (
        <FavoritesScreen
          includeBottomInset={false}
          onBrowseQuotes={() => setActiveTab('quotes')}
        />
      ) : null}
      <BottomTabBar
        activeTab={activeTab}
        favoritesCount={favoritesCount}
        onSelectTab={setActiveTab}
      />
    </View>
  );
}

describe('Favorites integration and screen synchronization', () => {
  it('saves on QuoteScreen, shows on FavoritesScreen, and syncs removal back', async () => {
    const { driver } = createMemoryDriver();
    await render(<TestAppShell storageDriver={driver} />);

    await waitFor(() => {
      expect(screen.getByTestId('favorite-toggle-button')).not.toBeDisabled();
    });

    // Save the current quote
    await fireEvent.press(screen.getByTestId('favorite-toggle-button'));

    await waitFor(() => {
      expect(screen.getByTestId('favorite-toggle-button')).toHaveProp(
        'accessibilityLabel',
        APP_STRINGS.a11y.removeFavoriteLabel
      );
      expect(screen.getByTestId('favorite-toggle-button')).toHaveTextContent(
        new RegExp(APP_STRINGS.savedFavoriteButton)
      );
      expect(screen.getByTestId('favorites-tab-badge')).toHaveTextContent('1');
    });

    // Switch to Favorites tab and confirm quote details appear
    await fireEvent.press(screen.getByTestId('tab-favorites'));

    expect(screen.getByTestId('favorite-card-sync-1')).toBeTruthy();
    expect(screen.getByText('Start where you are. Use what you have. Do what you can.')).toBeTruthy();
    expect(screen.getByText('— Arthur Ashe')).toBeTruthy();

    // Remove favorite from FavoritesScreen
    await fireEvent.press(screen.getByTestId('remove-favorite-sync-1'));

    await waitFor(() => {
      expect(screen.getByText(APP_STRINGS.favoritesEmptyTitle)).toBeTruthy();
    });

    // Tap Browse Quotes to return to QuoteScreen and verify button is unsaved
    await fireEvent.press(screen.getByTestId('retry-button'));

    expect(screen.getByTestId('favorite-toggle-button')).toHaveProp(
      'accessibilityLabel',
      APP_STRINGS.a11y.saveFavoriteLabel
    );
    expect(screen.getByTestId('favorite-toggle-button')).toHaveTextContent(
      new RegExp(APP_STRINGS.saveFavoriteButton)
    );
    expect(screen.queryByTestId('favorites-tab-badge')).toBeNull();
  });

  it('persists favorites across simulated app restarts', async () => {
    const { driver } = createMemoryDriver();

    const firstMount = await render(<TestAppShell storageDriver={driver} />);
    await waitFor(() => {
      expect(screen.getByTestId('favorite-toggle-button')).not.toBeDisabled();
    });

    await fireEvent.press(screen.getByTestId('favorite-toggle-button'));
    await waitFor(() => {
      expect(screen.getByTestId('favorites-tab-badge')).toHaveTextContent('1');
    });

    await firstMount.unmount();

    // Re-mount a fresh app tree backed by the same storage driver
    await render(<TestAppShell storageDriver={driver} />);
    await waitFor(() => {
      expect(screen.getByTestId('favorites-tab-badge')).toHaveTextContent('1');
      expect(screen.getByTestId('favorite-toggle-button')).toHaveProp(
        'accessibilityLabel',
        APP_STRINGS.a11y.removeFavoriteLabel
      );
      expect(screen.getByTestId('favorite-toggle-button')).toHaveTextContent(
        new RegExp(APP_STRINGS.savedFavoriteButton)
      );
    });

    await fireEvent.press(screen.getByTestId('tab-favorites'));
    expect(screen.getByTestId('favorite-card-sync-1')).toBeTruthy();
  });

  it('handles corrupted storage safely without crashing and shows empty state', async () => {
    const { driver } = createMemoryDriver({
      [FAVORITES_STORAGE_KEY]: 'corrupted-json{{{',
    });

    await render(<TestAppShell storageDriver={driver} />);
    await waitFor(() => {
      expect(screen.getByTestId('favorite-toggle-button')).not.toBeDisabled();
    });

    await fireEvent.press(screen.getByTestId('tab-favorites'));

    expect(screen.getByTestId('favorites-storage-warning')).toBeTruthy();
    expect(screen.getByText(APP_STRINGS.favoritesEmptyTitle)).toBeTruthy();
  });
});
