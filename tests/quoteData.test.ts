import { LONG_QUOTE_THRESHOLD } from '../src/constants/theme';
import { LOCAL_QUOTES } from '../src/data/quotes';
import { QUOTE_CATEGORIES } from '../src/types/quote';
import {
  findDuplicateIds,
  findDuplicateTexts,
  validateQuoteCollection,
} from '../src/utils/quoteValidation';

describe('LOCAL_QUOTES dataset', () => {
  it('contains at least 50 meaningful quotes', () => {
    expect(LOCAL_QUOTES.length).toBeGreaterThanOrEqual(50);
  });

  it('passes full schema and uniqueness validation', () => {
    const report = validateQuoteCollection(LOCAL_QUOTES);

    expect(report.isValid).toBe(true);
    expect(report.invalidCount).toBe(0);
    expect(report.validCount).toBe(LOCAL_QUOTES.length);
    expect(report.duplicateIds).toEqual([]);
    expect(report.duplicateTexts).toEqual([]);
  });

  it('contains strictly unique quote IDs', () => {
    expect(findDuplicateIds(LOCAL_QUOTES)).toEqual([]);
  });

  it('contains no duplicate quote texts after normalization', () => {
    expect(findDuplicateTexts(LOCAL_QUOTES)).toEqual([]);
  });

  it('has clean trimmed values for every quote field', () => {
    for (const quote of LOCAL_QUOTES) {
      expect(quote.id.trim()).toBe(quote.id);
      expect(quote.text.trim()).toBe(quote.text);
      expect(quote.author.trim()).toBe(quote.author);
      expect(quote.id.length).toBeGreaterThan(0);
      expect(quote.text.length).toBeGreaterThan(0);
      expect(quote.author.length).toBeGreaterThan(0);
    }
  });

  it('covers all defined categories with multiple entries', () => {
    for (const category of QUOTE_CATEGORIES) {
      const count = LOCAL_QUOTES.filter((quote) => quote.category === category).length;
      expect(count).toBeGreaterThanOrEqual(10);
    }
  });

  it('includes both short and long quotes to exercise responsive layouts', () => {
    const shortQuotes = LOCAL_QUOTES.filter((quote) => quote.text.length <= 50);
    const longQuotes = LOCAL_QUOTES.filter(
      (quote) => quote.text.length >= LONG_QUOTE_THRESHOLD
    );

    expect(shortQuotes.length).toBeGreaterThanOrEqual(5);
    expect(longQuotes.length).toBeGreaterThanOrEqual(1);
  });
});
