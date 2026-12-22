import type { Quote } from '../src/types/quote';
import {
  filterValidQuotes,
  findDuplicateIds,
  findDuplicateTexts,
  isValidQuote,
  normalizeQuoteText,
  validateQuoteCollection,
} from '../src/utils/quoteValidation';

const SAMPLE_QUOTE: Quote = {
  id: 'sample-1',
  text: 'Simplicity is the ultimate sophistication.',
  author: 'Leonardo da Vinci',
  category: 'Life',
};

describe('quoteValidation utilities', () => {
  it('normalizes whitespace and casing for text comparisons', () => {
    expect(normalizeQuoteText('  Hello   WORLD \n  ')).toBe('hello world');
  });

  it('accepts valid quote objects and rejects malformed entries', () => {
    expect(isValidQuote(SAMPLE_QUOTE)).toBe(true);
    expect(isValidQuote(null)).toBe(false);
    expect(isValidQuote('not-an-object')).toBe(false);
    expect(isValidQuote({ ...SAMPLE_QUOTE, id: '   ' })).toBe(false);
    expect(isValidQuote({ ...SAMPLE_QUOTE, text: '' })).toBe(false);
    expect(isValidQuote({ ...SAMPLE_QUOTE, author: '   ' })).toBe(false);
    expect(isValidQuote({ ...SAMPLE_QUOTE, category: 'Unknown' })).toBe(false);
  });

  it('detects duplicate quote IDs', () => {
    const duplicates = findDuplicateIds([
      SAMPLE_QUOTE,
      { ...SAMPLE_QUOTE, text: 'Different quote text.' },
      { ...SAMPLE_QUOTE, id: 'sample-2', text: 'Another quote.' },
    ]);

    expect(duplicates).toEqual(['sample-1']);
  });

  it('detects duplicate quote texts ignoring case and extra spaces', () => {
    const duplicates = findDuplicateTexts([
      SAMPLE_QUOTE,
      {
        id: 'sample-2',
        text: '  simplicity   is the ULTIMATE sophistication. ',
        author: 'Leonardo da Vinci',
        category: 'Life',
      },
    ]);

    expect(duplicates).toEqual(['simplicity is the ultimate sophistication.']);
  });

  it('filters out invalid entries and duplicate IDs while trimming strings', () => {
    const cleaned = filterValidQuotes([
      {
        id: '  q-1 ',
        text: '  Keep moving forward.  ',
        author: '  Author One ',
        category: 'Motivation',
      },
      { id: 'q-1', text: 'Duplicate ID quote.', author: 'Author Two', category: 'Life' },
      { id: 'q-2', text: '   ', author: 'Author Three', category: 'Education' },
      null,
      {
        id: 'q-3',
        text: 'Curiosity drives discovery.',
        author: 'Author Four',
        category: 'Education',
      },
    ]);

    expect(cleaned).toEqual([
      {
        id: 'q-1',
        text: 'Keep moving forward.',
        author: 'Author One',
        category: 'Motivation',
      },
      {
        id: 'q-3',
        text: 'Curiosity drives discovery.',
        author: 'Author Four',
        category: 'Education',
      },
    ]);
  });

  it('reports invalidity when collection has malformed entries or duplicates', () => {
    const report = validateQuoteCollection([
      SAMPLE_QUOTE,
      { ...SAMPLE_QUOTE },
      { ...SAMPLE_QUOTE, id: '   ' },
    ]);

    expect(report.isValid).toBe(false);
    expect(report.validCount).toBe(2);
    expect(report.invalidCount).toBe(1);
    expect(report.duplicateIds).toEqual(['sample-1']);
    expect(report.duplicateTexts).toEqual([
      'simplicity is the ultimate sophistication.',
    ]);
  });
});
