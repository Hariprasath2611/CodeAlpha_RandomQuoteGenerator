import type { FavoriteQuote } from '../../types/favorite';
import type { Quote } from '../../types/quote';

/**
 * Checks whether a quote ID is already present in the favorites list.
 */
export function isFavoriteQuote(
  favorites: readonly FavoriteQuote[],
  quoteId: string | null | undefined
): boolean {
  if (!quoteId) {
    return false;
  }
  const normalizedId = quoteId.trim();
  return favorites.some((favorite) => favorite.id === normalizedId);
}

/**
 * Removes duplicate favorite entries by quote ID while preserving order
 * and trimming text fields for consistent storage.
 */
export function deduplicateFavorites(
  favorites: readonly FavoriteQuote[]
): FavoriteQuote[] {
  const seenIds = new Set<string>();
  const unique: FavoriteQuote[] = [];

  for (const item of favorites) {
    const id = item.id.trim();
    if (!id || seenIds.has(id)) {
      continue;
    }
    seenIds.add(id);
    unique.push({
      id,
      text: item.text.trim(),
      author: item.author.trim(),
      category: item.category,
      savedAt: item.savedAt.trim(),
    });
  }

  return unique;
}

/**
 * Adds a quote to the front of the favorites list unless its ID already exists.
 * Returns the original array reference when the quote is already saved.
 */
export function addFavoriteQuote(
  favorites: readonly FavoriteQuote[],
  quote: Quote,
  savedAt: string = new Date().toISOString()
): readonly FavoriteQuote[] {
  const normalizedId = quote.id.trim();
  if (!normalizedId || isFavoriteQuote(favorites, normalizedId)) {
    return favorites;
  }

  const nextFavorite: FavoriteQuote = {
    id: normalizedId,
    text: quote.text.trim(),
    author: quote.author.trim(),
    category: quote.category,
    savedAt,
  };

  return [nextFavorite, ...favorites];
}

/**
 * Removes a quote from the favorites list by ID.
 * Returns the original array reference when the ID is not present.
 */
export function removeFavoriteQuote(
  favorites: readonly FavoriteQuote[],
  quoteId: string
): readonly FavoriteQuote[] {
  const normalizedId = quoteId.trim();
  if (!isFavoriteQuote(favorites, normalizedId)) {
    return favorites;
  }

  return favorites.filter((favorite) => favorite.id !== normalizedId);
}

/**
 * Toggles a quote's favorite state and reports which action occurred.
 */
export function toggleFavoriteQuote(
  favorites: readonly FavoriteQuote[],
  quote: Quote,
  savedAt: string = new Date().toISOString()
): {
  readonly favorites: readonly FavoriteQuote[];
  readonly action: 'added' | 'removed';
} {
  if (isFavoriteQuote(favorites, quote.id)) {
    return {
      favorites: removeFavoriteQuote(favorites, quote.id),
      action: 'removed',
    };
  }

  return {
    favorites: addFavoriteQuote(favorites, quote, savedAt),
    action: 'added',
  };
}
