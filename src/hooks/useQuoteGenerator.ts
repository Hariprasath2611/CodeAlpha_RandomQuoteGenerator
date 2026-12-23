import { useCallback, useMemo, useState } from 'react';
import {
  countQuotesByCategory,
  filterQuotesByCategory,
  selectInitialQuote,
  selectRandomQuote,
} from '../features/quotes/quoteSelector';
import { loadQuotes } from '../features/quotes/quoteService';
import {
  ALL_CATEGORIES,
  type Quote,
  type QuoteCategoryCounts,
  type QuoteError,
  type QuoteFilter,
  type QuoteLoadResult,
  type QuoteStatus,
  type RandomNumberGenerator,
} from '../types/quote';

export interface UseQuoteGeneratorOptions {
  readonly loadQuotesFn?: () => QuoteLoadResult;
  readonly random?: RandomNumberGenerator;
  readonly initialFilter?: QuoteFilter;
}

export interface QuoteGeneratorState {
  readonly status: QuoteStatus;
  readonly currentQuote: Quote | null;
  readonly error: QuoteError | null;
  readonly totalQuotes: number;
  readonly allQuotesCount: number;
  readonly viewedCount: number;
  readonly selectedFilter: QuoteFilter;
  readonly categoryCounts: QuoteCategoryCounts;
  readonly canRequestNext: boolean;
  readonly isLoading: boolean;
  readonly selectFilter: (filter: QuoteFilter) => void;
  readonly showNextQuote: () => void;
  readonly retry: () => void;
}

interface InternalState {
  readonly status: QuoteStatus;
  readonly allQuotes: readonly Quote[];
  readonly filteredQuotes: readonly Quote[];
  readonly selectedFilter: QuoteFilter;
  readonly currentQuote: Quote | null;
  readonly error: QuoteError | null;
  readonly viewedCount: number;
}

function resolveStateForFilter(
  allQuotes: readonly Quote[],
  filter: QuoteFilter,
  random: RandomNumberGenerator,
  excludeId: string | null = null
): InternalState {
  const filteredQuotes = filterQuotesByCategory(allQuotes, filter);

  if (filteredQuotes.length === 0) {
    return {
      status: 'empty',
      allQuotes,
      filteredQuotes,
      selectedFilter: filter,
      currentQuote: null,
      error: null,
      viewedCount: 0,
    };
  }

  const nextQuote =
    excludeId !== null && filteredQuotes.length > 1
      ? selectRandomQuote(filteredQuotes, { excludeId, random })
      : selectInitialQuote(filteredQuotes, random);

  if (nextQuote === null) {
    return {
      status: 'error',
      allQuotes,
      filteredQuotes,
      selectedFilter: filter,
      currentQuote: null,
      error: {
        code: 'SELECTION_FAILED',
        message: 'Could not select a quote from the active category.',
      },
      viewedCount: 0,
    };
  }

  return {
    status: 'ready',
    allQuotes,
    filteredQuotes,
    selectedFilter: filter,
    currentQuote: nextQuote,
    error: null,
    viewedCount: 1,
  };
}

function safeInvokeLoader(loadQuotesFn: () => QuoteLoadResult): QuoteLoadResult {
  try {
    return loadQuotesFn();
  } catch (error) {
    const message =
      error instanceof Error && error.message.trim().length > 0
        ? error.message
        : 'An unexpected error occurred while loading quotes.';

    return {
      ok: false,
      error: {
        code: 'LOAD_FAILED',
        message,
      },
    };
  }
}

function buildStateFromLoadResult(
  result: QuoteLoadResult,
  filter: QuoteFilter,
  random: RandomNumberGenerator
): InternalState {
  if (!result.ok) {
    return {
      status: 'error',
      allQuotes: [],
      filteredQuotes: [],
      selectedFilter: filter,
      currentQuote: null,
      error: result.error,
      viewedCount: 0,
    };
  }

  if (result.quotes.length === 0) {
    return {
      status: 'empty',
      allQuotes: [],
      filteredQuotes: [],
      selectedFilter: filter,
      currentQuote: null,
      error: null,
      viewedCount: 0,
    };
  }

  return resolveStateForFilter(result.quotes, filter, random);
}

/**
 * Manages quote loading, active category filtering, non-repeating random selection,
 * and empty/error/retry states independently of UI presentation.
 */
export function useQuoteGenerator(
  options: UseQuoteGeneratorOptions = {}
): QuoteGeneratorState {
  const {
    loadQuotesFn = loadQuotes,
    random = Math.random,
    initialFilter = ALL_CATEGORIES,
  } = options;

  const [state, setState] = useState<InternalState>(() =>
    buildStateFromLoadResult(safeInvokeLoader(loadQuotesFn), initialFilter, random)
  );

  const categoryCounts = useMemo(
    () => countQuotesByCategory(state.allQuotes),
    [state.allQuotes]
  );

  const selectFilter = useCallback(
    (filter: QuoteFilter) => {
      setState((previous) => {
        if (previous.selectedFilter === filter && previous.status !== 'error') {
          return previous;
        }

        if (previous.allQuotes.length === 0) {
          return {
            ...previous,
            selectedFilter: filter,
          };
        }

        return resolveStateForFilter(
          previous.allQuotes,
          filter,
          random,
          previous.currentQuote?.id ?? null
        );
      });
    },
    [random]
  );

  const showNextQuote = useCallback(() => {
    setState((previous) => {
      if (previous.status !== 'ready' || previous.filteredQuotes.length < 2) {
        return previous;
      }

      const nextQuote = selectRandomQuote(previous.filteredQuotes, {
        excludeId: previous.currentQuote?.id ?? null,
        random,
      });

      if (nextQuote === null) {
        return {
          ...previous,
          status: 'error',
          currentQuote: null,
          error: {
            code: 'SELECTION_FAILED',
            message: 'Could not select another quote from the active category.',
          },
        };
      }

      return {
        ...previous,
        currentQuote: nextQuote,
        error: null,
        viewedCount: previous.viewedCount + 1,
      };
    });
  }, [random]);

  const retry = useCallback(() => {
    setState((previous) => {
      const result = safeInvokeLoader(loadQuotesFn);
      return buildStateFromLoadResult(result, previous.selectedFilter, random);
    });
  }, [loadQuotesFn, random]);

  return {
    status: state.status,
    currentQuote: state.currentQuote,
    error: state.error,
    totalQuotes: state.filteredQuotes.length,
    allQuotesCount: state.allQuotes.length,
    viewedCount: state.viewedCount,
    selectedFilter: state.selectedFilter,
    categoryCounts,
    canRequestNext: state.status === 'ready' && state.filteredQuotes.length > 1,
    isLoading: state.status === 'loading',
    selectFilter,
    showNextQuote,
    retry,
  };
}
