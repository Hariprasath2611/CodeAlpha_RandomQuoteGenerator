import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppErrorBoundary } from './src/components/AppErrorBoundary';
import { BottomTabBar } from './src/components/BottomTabBar';
import {
  FavoritesProvider,
  useFavorites,
} from './src/features/favorites/FavoritesContext';
import { FavoritesScreen } from './src/features/favorites/FavoritesScreen';
import { QuoteScreen } from './src/features/quotes/QuoteScreen';
import type { AppTab } from './src/types/favorite';

export function AppContent(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<AppTab>('quotes');
  const { favoritesCount } = useFavorites();

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (activeTab === 'favorites') {
          setActiveTab('quotes');
          return true;
        }
        return false;
      }
    );

    return () => {
      subscription.remove();
    };
  }, [activeTab]);

  const isQuotesHidden = activeTab !== 'quotes';

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.screenWrapper,
          isQuotesHidden && styles.hiddenScreen,
        ]}
        accessibilityElementsHidden={isQuotesHidden}
        importantForAccessibility={
          isQuotesHidden ? 'no-hide-descendants' : 'auto'
        }
        testID="quotes-tab-wrapper"
      >
        <QuoteScreen includeBottomInset={false} />
      </View>

      {activeTab === 'favorites' ? (
        <View style={styles.screenWrapper}>
          <FavoritesScreen
            onBrowseQuotes={() => setActiveTab('quotes')}
            includeBottomInset={false}
          />
        </View>
      ) : null}

      <BottomTabBar
        activeTab={activeTab}
        favoritesCount={favoritesCount}
        onSelectTab={setActiveTab}
      />
    </View>
  );
}

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <AppErrorBoundary>
        <FavoritesProvider>
          <StatusBar style="dark" />
          <AppContent />
        </FavoritesProvider>
      </AppErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  screenWrapper: {
    flex: 1,
  },
  hiddenScreen: {
    display: 'none',
  },
});
