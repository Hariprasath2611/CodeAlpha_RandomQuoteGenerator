import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  FavoriteQuote,
  FavoritesLoadResult,
  FavoritesSaveResult,
  FavoritesStorageDriver,
  FavoritesStoragePayloadV1,
} from '../../types/favorite';
import { isValidQuote } from '../../utils/quoteValidation';
import { deduplicateFavorites } from './favoritesLogic';

export const FAVORITES_STORAGE_KEY = '@random_quote_generator/favorites_v1';
export const FAVORITES_SCHEMA_VERSION = 1 as const;

export const defaultFavoritesStorageDriver: FavoritesStorageDriver = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
};

/**
 * Validates that an unknown record matches the FavoriteQuote shape,
 * reusing the core quote validator and verifying a non-empty timestamp.
 */
export function isValidFavoriteQuote(
  candidate: unknown
): candidate is FavoriteQuote {
  if (!isValidQuote(candidate)) {
    return false;
  }

  const record = candidate as unknown as Record<string, unknown>;
  return (
    typeof record.savedAt === 'string' && record.savedAt.trim().length > 0
  );
}

/**
 * Safely parses and validates the persisted JSON payload.
 * Filters out individually corrupted or duplicate entries while keeping all valid favorites.
 */
export function parseFavoritesPayload(raw: string): FavoritesLoadResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      favorites: [],
      error: {
        code: 'CORRUPTED_DATA',
        message: 'Saved favorites could not be read because the data is corrupted.',
      },
    };
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return {
      ok: false,
      favorites: [],
      error: {
        code: 'INVALID_SCHEMA',
        message: 'Saved favorites data has an unexpected format.',
      },
    };
  }

  const payload = parsed as Record<string, unknown>;
  if (
    payload.version !== FAVORITES_SCHEMA_VERSION ||
    !Array.isArray(payload.favorites)
  ) {
    return {
      ok: false,
      favorites: [],
      error: {
        code: 'INVALID_SCHEMA',
        message: 'Saved favorites data version is unsupported.',
      },
    };
  }

  const rawEntries = payload.favorites;
  const validEntries: FavoriteQuote[] = [];
  for (const entry of rawEntries) {
    if (isValidFavoriteQuote(entry)) {
      validEntries.push(entry);
    }
  }

  const deduplicated = deduplicateFavorites(validEntries);
  const droppedCount = rawEntries.length - deduplicated.length;

  return {
    ok: true,
    favorites: deduplicated,
    droppedCount,
  };
}

/**
 * Loads saved favorite quotes from local storage without throwing or
 * overwriting unreadable existing data.
 */
export async function loadFavorites(
  driver: FavoritesStorageDriver = defaultFavoritesStorageDriver
): Promise<FavoritesLoadResult> {
  try {
    const raw = await driver.getItem(FAVORITES_STORAGE_KEY);
    if (raw === null) {
      return {
        ok: true,
        favorites: [],
        droppedCount: 0,
      };
    }

    return parseFavoritesPayload(raw);
  } catch (error) {
    const message =
      error instanceof Error && error.message.trim().length > 0
        ? error.message
        : 'Unable to load saved favorites from device storage.';

    return {
      ok: false,
      favorites: [],
      error: {
        code: 'READ_FAILED',
        message,
      },
    };
  }
}

/**
 * Persists a deduplicated, versioned favorites payload to local storage.
 */
export async function saveFavorites(
  favorites: readonly FavoriteQuote[],
  driver: FavoritesStorageDriver = defaultFavoritesStorageDriver
): Promise<FavoritesSaveResult> {
  try {
    const payload: FavoritesStoragePayloadV1 = {
      version: FAVORITES_SCHEMA_VERSION,
      favorites: deduplicateFavorites(favorites),
    };

    await driver.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error && error.message.trim().length > 0
        ? error.message
        : 'Unable to save favorites to device storage.';

    return {
      ok: false,
      error: {
        code: 'WRITE_FAILED',
        message,
      },
    };
  }
}
