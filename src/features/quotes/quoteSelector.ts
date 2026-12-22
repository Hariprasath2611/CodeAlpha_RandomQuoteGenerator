import {
  ALL_CATEGORIES,
  type Quote,
  type QuoteCategory,
  type QuoteCategoryCounts,
  type QuoteFilter,
  type RandomNumberGenerator,
} from '../../types/quote';

export interface SelectQuoteOptions {
  readonly excludeId?: string | null;
  readonly random?: RandomNumberGenerator;
}

/**
 * Returns only the quotes matching the active filter.
 * When `filter` is `ALL_CATEGORIES`, all quotes are returned.
 */
export function filterQuotesByCategory(
  quotes: readonly Quote[],
  filter: QuoteFilter
): readonly Quote[] {
  if (filter === ALL_CATEGORIES) {
    return quotes;
  }

  return quotes.filter((quote) => quote.category === filter);
}

/**
 * Computes quote totals for `All` and each individual category.
 */
export function countQuotesByCategory(
  quotes: readonly Quote[]
): QuoteCategoryCounts {
  const counts: Record<QuoteCategory, number> = {
    Motivation: 0,
    Education: 0,
    Inspiration: 0,
    Life: 0,
  };

  for (const quote of quotes) {
    if (quote.category in counts) {
      counts[quote.category] += 1;
    }
  }

  return {
    [ALL_CATEGORIES]: quotes.length,
    ...counts,
  };
}

/**
 * Clamps any numeric RNG output into the safe half-open interval [0, 1).
 */
export function clampRandomValue(rawValue: number): number {
  if (!Number.isFinite(rawValue) || rawValue <= 0) {
    return 0;
  }
  if (rawValue >= 1) {
    return 1 - Number.EPSILON;
  }
  return rawValue;
}

/**
 * Selects a random quote from the collection.
 * When two or more quotes are available and `excludeId` is provided,
 * the immediately previous quote is excluded so consecutive quotes never repeat.
 */
export function selectRandomQuote(
  quotes: readonly Quote[],
  options: SelectQuoteOptions = {}
): Quote | null {
  if (quotes.length === 0) {
    return null;
  }

  if (quotes.length === 1) {
    return quotes[0] ?? null;
  }

  const { excludeId = null, random = Math.random } = options;

  const candidates = excludeId
    ? quotes.filter((quote) => quote.id !== excludeId)
    : quotes;

  const pool = candidates.length > 0 ? candidates : quotes;
  const safeRandom = clampRandomValue(random());
  const index = Math.floor(safeRandom * pool.length);

  return pool[index] ?? pool[0] ?? null;
}

/**
 * Selects the initial quote displayed when the application opens.
 */
export function selectInitialQuote(
  quotes: readonly Quote[],
  random: RandomNumberGenerator = Math.random
): Quote | null {
  return selectRandomQuote(quotes, { random });
}
