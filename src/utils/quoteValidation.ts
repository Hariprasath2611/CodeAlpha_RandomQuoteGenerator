import { QUOTE_CATEGORIES, type Quote, type QuoteCategory } from '../types/quote';

export interface QuoteValidationReport {
  readonly isValid: boolean;
  readonly validCount: number;
  readonly invalidCount: number;
  readonly duplicateIds: readonly string[];
  readonly duplicateTexts: readonly string[];
}

const CATEGORY_SET: ReadonlySet<string> = new Set<QuoteCategory>(QUOTE_CATEGORIES);

/**
 * Normalizes quote text for duplicate comparisons by collapsing whitespace
 * and lowercasing.
 */
export function normalizeQuoteText(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Checks whether an unknown value conforms to the Quote contract with
 * non-empty trimmed id, text, author, and a recognized category.
 */
export function isValidQuote(candidate: unknown): candidate is Quote {
  if (typeof candidate !== 'object' || candidate === null) {
    return false;
  }

  const record = candidate as Record<string, unknown>;
  const { id, text, author, category } = record;

  return (
    typeof id === 'string' &&
    id.trim().length > 0 &&
    typeof text === 'string' &&
    text.trim().length > 0 &&
    typeof author === 'string' &&
    author.trim().length > 0 &&
    typeof category === 'string' &&
    CATEGORY_SET.has(category)
  );
}

/**
 * Returns duplicate quote IDs found in a collection.
 */
export function findDuplicateIds(quotes: readonly Quote[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const quote of quotes) {
    const key = quote.id.trim();
    if (seen.has(key)) {
      duplicates.add(key);
    } else {
      seen.add(key);
    }
  }

  return Array.from(duplicates);
}

/**
 * Returns normalized duplicate quote texts found in a collection.
 */
export function findDuplicateTexts(quotes: readonly Quote[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const quote of quotes) {
    const key = normalizeQuoteText(quote.text);
    if (seen.has(key)) {
      duplicates.add(key);
    } else {
      seen.add(key);
    }
  }

  return Array.from(duplicates);
}

/**
 * Filters a list of raw entries down to valid, trimmed Quote records while
 * dropping malformed entries and duplicate IDs.
 */
export function filterValidQuotes(entries: readonly unknown[]): Quote[] {
  const seenIds = new Set<string>();
  const valid: Quote[] = [];

  for (const entry of entries) {
    if (!isValidQuote(entry)) {
      continue;
    }

    const trimmedId = entry.id.trim();
    if (seenIds.has(trimmedId)) {
      continue;
    }

    seenIds.add(trimmedId);
    valid.push({
      id: trimmedId,
      text: entry.text.trim(),
      author: entry.author.trim(),
      category: entry.category,
    });
  }

  return valid;
}

/**
 * Produces a structured validation report for a quote collection.
 */
export function validateQuoteCollection(quotes: readonly Quote[]): QuoteValidationReport {
  let validCount = 0;
  let invalidCount = 0;

  for (const quote of quotes) {
    if (isValidQuote(quote)) {
      validCount += 1;
    } else {
      invalidCount += 1;
    }
  }

  const duplicateIds = findDuplicateIds(quotes);
  const duplicateTexts = findDuplicateTexts(quotes);

  return {
    isValid: invalidCount === 0 && duplicateIds.length === 0 && duplicateTexts.length === 0,
    validCount,
    invalidCount,
    duplicateIds,
    duplicateTexts,
  };
}
