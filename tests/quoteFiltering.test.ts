import { LOCAL_QUOTES } from '../src/data/quotes';
import {
  countQuotesByCategory,
  filterQuotesByCategory,
  selectInitialQuote,
  selectRandomQuote,
} from '../src/features/quotes/quoteSelector';
import { ALL_CATEGORIES, QUOTE_CATEGORIES, type Quote } from '../src/types/quote';

const MIXED_QUOTES: readonly Quote[] = [
  { id: 'm-1', text: 'Keep pushing forward.', author: 'Author M1', category: 'Motivation' },
  { id: 'm-2', text: 'Consistency builds strength.', author: 'Author M2', category: 'Motivation' },
  { id: 'e-1', text: 'Learning never exhausts the mind.', author: 'Author E1', category: 'Education' },
  { id: 'i-1', text: 'Create what you wish existed.', author: 'Author I1', category: 'Inspiration' },
];

describe('category filtering logic', () => {
  it('returns all quotes when All Categories is selected', () => {
    expect(filterQuotesByCategory(LOCAL_QUOTES, ALL_CATEGORIES)).toEqual(LOCAL_QUOTES);
    expect(filterQuotesByCategory(MIXED_QUOTES, ALL_CATEGORIES)).toHaveLength(4);
  });

  it('filters quotes strictly by the selected category', () => {
    for (const category of QUOTE_CATEGORIES) {
      const filtered = filterQuotesByCategory(LOCAL_QUOTES, category);
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((quote) => quote.category === category)).toBe(true);
    }
  });

  it('returns an empty array when a category has no matching quotes', () => {
    expect(filterQuotesByCategory(MIXED_QUOTES, 'Life')).toEqual([]);
    expect(filterQuotesByCategory([], 'Motivation')).toEqual([]);
  });

  it('computes accurate counts for All and every category', () => {
    expect(countQuotesByCategory(MIXED_QUOTES)).toEqual({
      All: 4,
      Motivation: 2,
      Education: 1,
      Inspiration: 1,
      Life: 0,
    });

    expect(countQuotesByCategory([])).toEqual({
      All: 0,
      Motivation: 0,
      Education: 0,
      Inspiration: 0,
      Life: 0,
    });

    const localCounts = countQuotesByCategory(LOCAL_QUOTES);
    expect(localCounts.All).toBe(LOCAL_QUOTES.length);
    expect(localCounts.Motivation).toBe(15);
    expect(localCounts.Education).toBe(15);
    expect(localCounts.Inspiration).toBe(15);
    expect(localCounts.Life).toBe(15);
  });

  it('selects randomly within the filtered category without repeating previous quote', () => {
    const motivationQuotes = filterQuotesByCategory(LOCAL_QUOTES, 'Motivation');
    let previous = selectInitialQuote(motivationQuotes);
    expect(previous?.category).toBe('Motivation');

    for (let i = 0; i < 100; i += 1) {
      const next = selectRandomQuote(motivationQuotes, {
        excludeId: previous?.id,
      });
      expect(next).not.toBeNull();
      expect(next?.category).toBe('Motivation');
      expect(next?.id).not.toBe(previous?.id);
      previous = next;
    }
  });
});
