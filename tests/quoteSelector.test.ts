import { LOCAL_QUOTES } from '../src/data/quotes';
import {
  clampRandomValue,
  selectInitialQuote,
  selectRandomQuote,
} from '../src/features/quotes/quoteSelector';
import type { Quote } from '../src/types/quote';

const THREE_QUOTES: readonly Quote[] = [
  { id: 'a', text: 'Quote A', author: 'Author A', category: 'Motivation' },
  { id: 'b', text: 'Quote B', author: 'Author B', category: 'Education' },
  { id: 'c', text: 'Quote C', author: 'Author C', category: 'Life' },
];

describe('quoteSelector', () => {
  it('clamps invalid or out-of-range random values safely into [0, 1)', () => {
    expect(clampRandomValue(-0.5)).toBe(0);
    expect(clampRandomValue(Number.NaN)).toBe(0);
    expect(clampRandomValue(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampRandomValue(0)).toBe(0);
    expect(clampRandomValue(0.42)).toBe(0.42);
    expect(clampRandomValue(1)).toBeLessThan(1);
    expect(clampRandomValue(1.9)).toBeLessThan(1);
  });

  it('returns null when the quote collection is empty', () => {
    expect(selectRandomQuote([])).toBeNull();
    expect(selectInitialQuote([])).toBeNull();
  });

  it('returns the sole quote when the collection has only one entry', () => {
    const single = [THREE_QUOTES[0] as Quote];

    expect(selectRandomQuote(single)).toEqual(single[0]);
    expect(selectRandomQuote(single, { excludeId: 'a' })).toEqual(single[0]);
  });

  it('always selects the other quote when two quotes are available', () => {
    const pair = THREE_QUOTES.slice(0, 2);

    expect(selectRandomQuote(pair, { excludeId: 'a', random: () => 0 })?.id).toBe('b');
    expect(selectRandomQuote(pair, { excludeId: 'a', random: () => 0.99 })?.id).toBe('b');
    expect(selectRandomQuote(pair, { excludeId: 'b', random: () => 0.5 })?.id).toBe('a');
  });

  it('selects quotes deterministically when a custom RNG is provided', () => {
    expect(selectInitialQuote(THREE_QUOTES, () => 0)?.id).toBe('a');
    expect(selectInitialQuote(THREE_QUOTES, () => 0.5)?.id).toBe('b');
    expect(selectInitialQuote(THREE_QUOTES, () => 0.99)?.id).toBe('c');
  });

  it('never repeats the immediately previous quote across many selections', () => {
    let previous = selectInitialQuote(LOCAL_QUOTES);
    expect(previous).not.toBeNull();

    for (let i = 0; i < 500; i += 1) {
      const next = selectRandomQuote(LOCAL_QUOTES, { excludeId: previous?.id });
      expect(next).not.toBeNull();
      expect(next?.id).not.toBe(previous?.id);
      previous = next;
    }
  });

  it('handles excludeId values that do not exist in the collection', () => {
    const selected = selectRandomQuote(THREE_QUOTES, {
      excludeId: 'missing-id',
      random: () => 0.4,
    });

    expect(selected?.id).toBe('b');
  });
});
