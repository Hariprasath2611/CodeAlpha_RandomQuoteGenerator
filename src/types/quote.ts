export const QUOTE_CATEGORIES = [
  'Motivation',
  'Education',
  'Inspiration',
  'Life',
] as const;

export type QuoteCategory = (typeof QUOTE_CATEGORIES)[number];

export const ALL_CATEGORIES = 'All' as const;

export type QuoteFilter = typeof ALL_CATEGORIES | QuoteCategory;

export const QUOTE_FILTER_OPTIONS: readonly QuoteFilter[] = [
  ALL_CATEGORIES,
  ...QUOTE_CATEGORIES,
];

export type QuoteCategoryCounts = Readonly<Record<QuoteFilter, number>>;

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

export type QuoteCopyResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly errorMessage: string };

export type QuoteShareResult =
  | { readonly status: 'shared' }
  | { readonly status: 'dismissed' }
  | { readonly status: 'error'; readonly errorMessage: string };

export type QuoteFeedbackKind = 'success' | 'info' | 'error';

export interface QuoteActionFeedback {
  readonly kind: QuoteFeedbackKind;
  readonly message: string;
}
