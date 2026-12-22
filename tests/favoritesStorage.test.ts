import {
  FAVORITES_SCHEMA_VERSION,
  FAVORITES_STORAGE_KEY,
  isValidFavoriteQuote,
  loadFavorites,
  parseFavoritesPayload,
  saveFavorites,
} from '../src/features/favorites/favoritesStorage';
import type {
  FavoriteQuote,
  FavoritesStorageDriver,
} from '../src/types/favorite';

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

const SAMPLE_FAVORITE: FavoriteQuote = {
  id: 'fav-1',
  text: 'Curiosity is the wick in the candle of learning.',
  author: 'William Arthur Ward',
  category: 'Education',
  savedAt: '2026-12-22T10:00:00.000Z',
};

describe('favoritesStorage', () => {
  it('validates FavoriteQuote shape including savedAt timestamp', () => {
    expect(isValidFavoriteQuote(SAMPLE_FAVORITE)).toBe(true);
    expect(isValidFavoriteQuote({ ...SAMPLE_FAVORITE, savedAt: '' })).toBe(false);
    expect(isValidFavoriteQuote({ ...SAMPLE_FAVORITE, text: '   ' })).toBe(false);
    expect(isValidFavoriteQuote(null)).toBe(false);
  });

  it('persists and reloads favorites across simulated restarts', async () => {
    const { driver } = createMemoryDriver();

    const saveResult = await saveFavorites([SAMPLE_FAVORITE], driver);
    expect(saveResult).toEqual({ ok: true });

    const loadResult = await loadFavorites(driver);
    expect(loadResult).toEqual({
      ok: true,
      favorites: [SAMPLE_FAVORITE],
      droppedCount: 0,
    });
  });

  it('returns an empty list when no favorites have been saved yet', async () => {
    const { driver } = createMemoryDriver();

    const result = await loadFavorites(driver);

    expect(result).toEqual({
      ok: true,
      favorites: [],
      droppedCount: 0,
    });
  });

  it('handles corrupted JSON safely without overwriting stored data', async () => {
    const { driver } = createMemoryDriver({
      [FAVORITES_STORAGE_KEY]: '{not valid json',
    });

    const result = await loadFavorites(driver);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('CORRUPTED_DATA');
    }
    expect(driver.setItem).not.toHaveBeenCalled();
  });

  it('rejects unsupported schema versions or malformed root payloads', () => {
    const wrongVersion = parseFavoritesPayload(
      JSON.stringify({ version: 99, favorites: [] })
    );
    expect(wrongVersion.ok).toBe(false);
    if (!wrongVersion.ok) {
      expect(wrongVersion.error.code).toBe('INVALID_SCHEMA');
    }

    const nonObject = parseFavoritesPayload(JSON.stringify('invalid'));
    expect(nonObject.ok).toBe(false);
    if (!nonObject.ok) {
      expect(nonObject.error.code).toBe('INVALID_SCHEMA');
    }
  });

  it('preserves valid favorites when some entries are malformed or duplicated', () => {
    const payload = JSON.stringify({
      version: FAVORITES_SCHEMA_VERSION,
      favorites: [
        SAMPLE_FAVORITE,
        { ...SAMPLE_FAVORITE },
        { id: 'broken', text: '', author: 'Nobody', category: 'Life', savedAt: 'x' },
        null,
      ],
    });

    const result = parseFavoritesPayload(payload);

    expect(result).toEqual({
      ok: true,
      favorites: [SAMPLE_FAVORITE],
      droppedCount: 3,
    });
  });

  it('returns typed errors when storage read or write throws', async () => {
    const failingDriver: FavoritesStorageDriver = {
      getItem: jest.fn(async () => {
        throw new Error('Disk read error');
      }),
      setItem: jest.fn(async () => {
        throw new Error('Disk full');
      }),
    };

    const loadResult = await loadFavorites(failingDriver);
    expect(loadResult.ok).toBe(false);
    if (!loadResult.ok) {
      expect(loadResult.error).toEqual({
        code: 'READ_FAILED',
        message: 'Disk read error',
      });
    }

    const saveResult = await saveFavorites([SAMPLE_FAVORITE], failingDriver);
    expect(saveResult).toEqual({
      ok: false,
      error: {
        code: 'WRITE_FAILED',
        message: 'Disk full',
      },
    });
  });
});
