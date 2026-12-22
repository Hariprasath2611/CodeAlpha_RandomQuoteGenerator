export const QUOTE_CATEGORIES = [
  'Motivation',
  'Education',
  'Inspiration',
  'Life',
] as const;

export type QuoteCategory = (typeof QUOTE_CATEGORIES)[number];

export interface Quote {
  readonly id: string;
  readonly text: string;
  readonly author: string;
  readonly category: QuoteCategory;
}

export type QuoteStatus = 'loading' | 'ready' | 'empty' | 'error';

export type QuoteErrorCode =
  | 'INVALID_COLLECTION'
  | 'LOAD_FAILED'
  | 'SELECTION_FAILED';

export interface QuoteError {
  readonly code: QuoteErrorCode;
  readonly message: string;
}

export type QuoteLoadResult =
  | {
      readonly ok: true;
      readonly quotes: readonly Quote[];
    }
  | {
      readonly ok: false;
      readonly error: QuoteError;
    };

export type RandomNumberGenerator = () => number;
