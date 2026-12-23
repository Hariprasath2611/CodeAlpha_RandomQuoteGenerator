import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { APP_STRINGS } from '../../constants/strings';
import type {
  FavoriteQuote,
  FavoritesError,
  FavoritesStorageDriver,
} from '../../types/favorite';
import type { Quote } from '../../types/quote';
import {
  addFavoriteQuote,
  isFavoriteQuote,
  removeFavoriteQuote,
  toggleFavoriteQuote,
} from './favoritesLogic';
import {
  defaultFavoritesStorageDriver,
  loadFavorites,
  saveFavorites,
} from './favoritesStorage';

export interface FavoritesContextValue {
  readonly favorites: readonly FavoriteQuote[];
  readonly favoritesCount: number;
  readonly isLoading: boolean;
  readonly isHydrated: boolean;
  readonly isSaving: boolean;
  readonly error: FavoritesError | null;
  readonly isFavorite: (quoteId: string | null | undefined) => boolean;
  readonly addFavorite: (quote: Quote) => Promise<void>;
  readonly removeFavorite: (quoteId: string) => Promise<void>;
  readonly toggleFavorite: (quote: Quote) => Promise<'added' | 'removed' | null>;
  readonly retryHydration: () => Promise<void>;
  readonly retrySave: () => Promise<void>;
  readonly clearError: () => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export interface FavoritesProviderProps {
  readonly children: React.ReactNode;
  readonly storageDriver?: FavoritesStorageDriver;
}

/**
 * Provides synchronized, persisted favorites state across all screens.
 * Uses a ref-backed snapshot and serialized write queue so rapid toggles
 * never lose updates or create duplicate entries.
 */
export function FavoritesProvider({
  children,
  storageDriver = defaultFavoritesStorageDriver,
}: FavoritesProviderProps): React.JSX.Element {
  const [favorites, setFavorites] = useState<readonly FavoriteQuote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<FavoritesError | null>(null);

  const favoritesRef = useRef<readonly FavoriteQuote[]>([]);
  const isHydratedRef = useRef<boolean>(false);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const pendingWritesRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const applyLoadResult = useCallback(
    (result: Awaited<ReturnType<typeof loadFavorites>>) => {
      if (result.ok) {
        favoritesRef.current = result.favorites;
        setFavorites(result.favorites);
        setError(
          result.droppedCount > 0
            ? {
                code: 'CORRUPTED_DATA',
                message: APP_STRINGS.favoritesCorruptedMessage,
              }
            : null
        );
      } else {
        // Do NOT overwrite unreadable storage automatically on hydration failure.
        favoritesRef.current = [];
        setFavorites([]);
        setError(result.error);
      }

      isHydratedRef.current = true;
      setIsHydrated(true);
      setIsLoading(false);
    },
    []
  );

  const hydrate = useCallback(async () => {
    if (mountedRef.current) {
      setIsLoading(true);
    }

    const result = await loadFavorites(storageDriver);
    if (!mountedRef.current) {
      return;
    }

    applyLoadResult(result);
  }, [applyLoadResult, storageDriver]);

  useEffect(() => {
    let cancelled = false;

    void loadFavorites(storageDriver).then((result) => {
      if (!cancelled && mountedRef.current) {
        applyLoadResult(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [applyLoadResult, storageDriver]);

  const enqueuePersist = useCallback(
    (nextFavorites: readonly FavoriteQuote[]): Promise<void> => {
      pendingWritesRef.current += 1;
      if (mountedRef.current) {
        setIsSaving(true);
      }

      const task = writeQueueRef.current.then(async () => {
        const result = await saveFavorites(nextFavorites, storageDriver);
        if (!mountedRef.current) {
          return;
        }

        if (!result.ok) {
          setError({
            code: 'WRITE_FAILED',
            message: APP_STRINGS.favoritesWriteErrorMessage,
          });
        } else {
          setError((current) =>
            current?.code === 'WRITE_FAILED' ? null : current
          );
        }
      });

      writeQueueRef.current = task.finally(() => {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
        if (mountedRef.current && pendingWritesRef.current === 0) {
          setIsSaving(false);
        }
      });

      return task;
    },
    [storageDriver]
  );

  const commitFavorites = useCallback(
    async (nextFavorites: readonly FavoriteQuote[]): Promise<void> => {
      favoritesRef.current = nextFavorites;
      if (mountedRef.current) {
        setFavorites(nextFavorites);
      }
      await enqueuePersist(nextFavorites);
    },
    [enqueuePersist]
  );

  const isFavorite = useCallback(
    (quoteId: string | null | undefined): boolean =>
      isFavoriteQuote(favorites, quoteId),
    [favorites]
  );

  const addFavorite = useCallback(
    async (quote: Quote): Promise<void> => {
      if (!isHydratedRef.current) {
        return;
      }
      const next = addFavoriteQuote(favoritesRef.current, quote);
      if (next === favoritesRef.current) {
        return;
      }
      await commitFavorites(next);
    },
    [commitFavorites]
  );

  const removeFavorite = useCallback(
    async (quoteId: string): Promise<void> => {
      if (!isHydratedRef.current) {
        return;
      }
      const next = removeFavoriteQuote(favoritesRef.current, quoteId);
      if (next === favoritesRef.current) {
        return;
      }
      await commitFavorites(next);
    },
    [commitFavorites]
  );

  const toggleFavorite = useCallback(
    async (quote: Quote): Promise<'added' | 'removed' | null> => {
      if (!isHydratedRef.current) {
        return null;
      }
      const toggled = toggleFavoriteQuote(favoritesRef.current, quote);
      if (toggled.favorites === favoritesRef.current) {
        return null;
      }
      await commitFavorites(toggled.favorites);
      return toggled.action;
    },
    [commitFavorites]
  );

  const retrySave = useCallback(async (): Promise<void> => {
    if (!isHydratedRef.current) {
      return;
    }
    await enqueuePersist(favoritesRef.current);
  }, [enqueuePersist]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      favoritesCount: favorites.length,
      isLoading,
      isHydrated,
      isSaving,
      error,
      isFavorite,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      retryHydration: hydrate,
      retrySave,
      clearError,
    }),
    [
      addFavorite,
      clearError,
      error,
      favorites,
      hydrate,
      isFavorite,
      isHydrated,
      isLoading,
      isSaving,
      removeFavorite,
      retrySave,
      toggleFavorite,
    ]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

/**
 * Hook to access synchronized favorites state and actions.
 * Must be used inside a `<FavoritesProvider>`.
 */
export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (context === null) {
    throw new Error('useFavorites must be used within a FavoritesProvider.');
  }
  return context;
}
