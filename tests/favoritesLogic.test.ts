import {
  addFavoriteQuote,
  deduplicateFavorites,
  isFavoriteQuote,
  removeFavoriteQuote,
  toggleFavoriteQuote,
} from '../src/features/favorites/favoritesLogic';
import type { FavoriteQuote } from '../src/types/favorite';
import type { Quote } from '../src/types/quote';

const QUOTE_A: Quote = {
  id: 'fav-a',
  text: 'Action is the foundational key to all success.',
  author: 'Pablo Picasso',
  category: 'Motivation',
};

const QUOTE_B: Quote = {
  id: 'fav-b',
  text: 'Simplicity is the ultimate sophistication.',
  author: 'Leonardo da Vinci',
  category: 'Life',
};

describe('favoritesLogic', () => {
  it('checks whether a quote ID is favorited', () => {
    const favorites: readonly FavoriteQuote[] = [
      { ...QUOTE_A, savedAt: '2026-12-22T10:00:00.000Z' },
    ];

    expect(isFavoriteQuote(favorites, 'fav-a')).toBe(true);
    expect(isFavoriteQuote(favorites, '  fav-a  ')).toBe(true);
    expect(isFavoriteQuote(favorites, 'fav-b')).toBe(false);
    expect(isFavoriteQuote(favorites, null)).toBe(false);
    expect(isFavoriteQuote(favorites, undefined)).toBe(false);
  });

  it('adds a favorite quote to the front with savedAt timestamp', () => {
    const initial: readonly FavoriteQuote[] = [
      { ...QUOTE_A, savedAt: '2026-12-22T09:00:00.000Z' },
    ];
    const timestamp = '2026-12-22T10:00:00.000Z';

    const updated = addFavoriteQuote(initial, QUOTE_B, timestamp);

    expect(updated).toHaveLength(2);
    expect(updated[0]).toEqual({ ...QUOTE_B, savedAt: timestamp });
    expect(updated[1]?.id).toBe('fav-a');
  });

  it('prevents duplicate favorites and returns original reference', () => {
    const initial: readonly FavoriteQuote[] = [
      { ...QUOTE_A, savedAt: '2026-12-22T09:00:00.000Z' },
    ];

    const result = addFavoriteQuote(initial, QUOTE_A, '2026-12-22T10:00:00.000Z');

    expect(result).toBe(initial);
    expect(result).toHaveLength(1);
  });

  it('removes a favorite quote by ID and ignores missing IDs', () => {
    const initial: readonly FavoriteQuote[] = [
      { ...QUOTE_A, savedAt: '2026-12-22T09:00:00.000Z' },
      { ...QUOTE_B, savedAt: '2026-12-22T10:00:00.000Z' },
    ];

    const removed = removeFavoriteQuote(initial, 'fav-a');
    expect(removed.map((item) => item.id)).toEqual(['fav-b']);

    const unchanged = removeFavoriteQuote(removed, 'missing-id');
    expect(unchanged).toBe(removed);
  });

  it('toggles quotes between added and removed states', () => {
    const added = toggleFavoriteQuote([], QUOTE_A, '2026-12-22T10:00:00.000Z');
    expect(added.action).toBe('added');
    expect(added.favorites).toHaveLength(1);

    const removed = toggleFavoriteQuote(added.favorites, QUOTE_A);
    expect(removed.action).toBe('removed');
    expect(removed.favorites).toHaveLength(0);
  });

  it('deduplicates entries and trims string fields', () => {
    const cleaned = deduplicateFavorites([
      {
        id: ' fav-a ',
        text: '  Quote A  ',
        author: '  Author A ',
        category: 'Motivation',
        savedAt: ' 2026-12-22T10:00:00.000Z ',
      },
      {
        id: 'fav-a',
        text: 'Duplicate A',
        author: 'Author A',
        category: 'Motivation',
        savedAt: '2026-12-22T11:00:00.000Z',
      },
    ]);

    expect(cleaned).toEqual([
      {
        id: 'fav-a',
        text: 'Quote A',
        author: 'Author A',
        category: 'Motivation',
        savedAt: '2026-12-22T10:00:00.000Z',
      },
    ]);
  });
});
