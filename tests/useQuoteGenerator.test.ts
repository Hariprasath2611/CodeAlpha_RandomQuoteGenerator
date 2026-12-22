import { act, renderHook } from '@testing-library/react-native';
import { loadQuotes } from '../src/features/quotes/quoteService';
import { useQuoteGenerator } from '../src/hooks/useQuoteGenerator';
import { ALL_CATEGORIES, type Quote, type QuoteLoadResult } from '../src/types/quote';

const TEST_QUOTES: readonly Quote[] = [
  { id: 't-1', text: 'First test quote.', author: 'Author One', category: 'Motivation' },
  { id: 't-2', text: 'Second test quote.', author: 'Author Two', category: 'Education' },
  { id: 't-3', text: 'Third test quote.', author: 'Author Three', category: 'Motivation' },
  { id: 't-4', text: 'Fourth test quote.', author: 'Author Four', category: 'Life' },
];

describe('loadQuotes service', () => {
  it('loads and validates the default local quote collection', () => {
    const result = loadQuotes();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.quotes.length).toBeGreaterThanOrEqual(50);
    }
  });

  it('returns a typed error when source data is not an array', () => {
    const result = loadQuotes(null as unknown as readonly Quote[]);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('INVALID_COLLECTION');
    }
  });

  it('returns an empty list when given an empty collection', () => {
    const result = loadQuotes([]);

    expect(result).toEqual({ ok: true, quotes: [] });
  });
});

describe('useQuoteGenerator hook', () => {
  it('displays a quote immediately on initialization', async () => {
    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: () => ({ ok: true, quotes: TEST_QUOTES }),
        random: () => 0,
      })
    );

    expect(result.current.status).toBe('ready');
    expect(result.current.currentQuote?.id).toBe('t-1');
    expect(result.current.selectedFilter).toBe(ALL_CATEGORIES);
    expect(result.current.totalQuotes).toBe(4);
    expect(result.current.allQuotesCount).toBe(4);
    expect(result.current.viewedCount).toBe(1);
    expect(result.current.canRequestNext).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('selects a different quote on showNextQuote and increments viewedCount', async () => {
    const sequence = [0, 0, 0];
    let index = 0;
    const rng = () => {
      const value = sequence[index] ?? 0;
      index += 1;
      return value;
    };

    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: () => ({ ok: true, quotes: TEST_QUOTES }),
        random: rng,
      })
    );

    const firstId = result.current.currentQuote?.id;

    await act(async () => {
      result.current.showNextQuote();
    });

    expect(result.current.currentQuote?.id).not.toBe(firstId);
    expect(result.current.viewedCount).toBe(2);
  });

  it('filters quotes by category and restricts showNextQuote to that category', async () => {
    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: () => ({ ok: true, quotes: TEST_QUOTES }),
        random: () => 0,
      })
    );

    expect(result.current.categoryCounts).toEqual({
      All: 4,
      Motivation: 2,
      Education: 1,
      Inspiration: 0,
      Life: 1,
    });

    await act(async () => {
      result.current.selectFilter('Motivation');
    });

    expect(result.current.selectedFilter).toBe('Motivation');
    expect(result.current.totalQuotes).toBe(2);
    expect(result.current.currentQuote?.category).toBe('Motivation');
    expect(result.current.currentQuote?.id).toBe('t-3');
    expect(result.current.viewedCount).toBe(1);
    expect(result.current.canRequestNext).toBe(true);

    await act(async () => {
      result.current.showNextQuote();
    });

    expect(result.current.currentQuote?.category).toBe('Motivation');
    expect(result.current.currentQuote?.id).toBe('t-1');
    expect(result.current.viewedCount).toBe(2);
  });

  it('handles selecting an empty category and allows switching back to All', async () => {
    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: () => ({ ok: true, quotes: TEST_QUOTES }),
        random: () => 0,
      })
    );

    await act(async () => {
      result.current.selectFilter('Inspiration');
    });

    expect(result.current.status).toBe('empty');
    expect(result.current.selectedFilter).toBe('Inspiration');
    expect(result.current.currentQuote).toBeNull();
    expect(result.current.totalQuotes).toBe(0);
    expect(result.current.allQuotesCount).toBe(4);
    expect(result.current.canRequestNext).toBe(false);

    await act(async () => {
      result.current.selectFilter(ALL_CATEGORIES);
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.selectedFilter).toBe(ALL_CATEGORIES);
    expect(result.current.currentQuote).not.toBeNull();
    expect(result.current.totalQuotes).toBe(4);
  });

  it('treats re-selecting the active filter as a no-op', async () => {
    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: () => ({ ok: true, quotes: TEST_QUOTES }),
        random: () => 0,
      })
    );

    const initialQuote = result.current.currentQuote;

    await act(async () => {
      result.current.showNextQuote();
    });

    const afterNext = result.current.currentQuote;
    const countAfterNext = result.current.viewedCount;

    await act(async () => {
      result.current.selectFilter(ALL_CATEGORIES);
    });

    expect(result.current.currentQuote?.id).toBe(afterNext?.id);
    expect(result.current.currentQuote?.id).not.toBe(initialQuote?.id);
    expect(result.current.viewedCount).toBe(countAfterNext);
  });

  it('disables next quote requests when only one quote is available', async () => {
    const singleQuote = [TEST_QUOTES[0] as Quote];
    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: () => ({ ok: true, quotes: singleQuote }),
      })
    );

    expect(result.current.status).toBe('ready');
    expect(result.current.canRequestNext).toBe(false);

    await act(async () => {
      result.current.showNextQuote();
    });

    expect(result.current.currentQuote?.id).toBe('t-1');
    expect(result.current.viewedCount).toBe(1);
  });

  it('exposes empty status when the collection has no quotes', async () => {
    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: () => ({ ok: true, quotes: [] }),
      })
    );

    expect(result.current.status).toBe('empty');
    expect(result.current.currentQuote).toBeNull();
    expect(result.current.canRequestNext).toBe(false);
    expect(result.current.totalQuotes).toBe(0);
  });

  it('exposes error status and recovers when retry succeeds', async () => {
    let shouldFail = true;
    const loader = (): QuoteLoadResult => {
      if (shouldFail) {
        return {
          ok: false,
          error: { code: 'LOAD_FAILED', message: 'Temporary read error' },
        };
      }
      return { ok: true, quotes: TEST_QUOTES };
    };

    const { result } = await renderHook(() =>
      useQuoteGenerator({
        loadQuotesFn: loader,
        random: () => 0.4,
      })
    );

    expect(result.current.status).toBe('error');
    expect(result.current.error?.message).toBe('Temporary read error');
    expect(result.current.currentQuote).toBeNull();

    shouldFail = false;

    await act(async () => {
      result.current.retry();
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.error).toBeNull();
    expect(result.current.currentQuote).not.toBeNull();
    expect(result.current.viewedCount).toBe(1);
  });
});
