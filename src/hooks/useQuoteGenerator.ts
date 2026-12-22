import { useCallback, useState } from 'react';
import { loadQuotes } from '../features/quotes/quoteService';
import {
  selectInitialQuote,
  selectRandomQuote,
} from '../features/quotes/quoteSelector';
import type {
  Quote,
  QuoteError,
  QuoteLoadResult,
  QuoteStatus,
  RandomNumberGenerator,
} from '../types/quote';

export interface UseQuoteGeneratorOptions {
  readonly loadQuotesFn?: () => QuoteLoadResult;
  readonly random?: RandomNumberGenerator;
}

export interface QuoteGeneratorState {
  readonly status: QuoteStatus;
  readonly currentQuote: Quote | null;
  readonly error: QuoteError | null;
  readonly totalQuotes: number;
  readonly viewedCount: number;
  readonly canRequestNext: boolean;
  readonly isLoading: boolean;
  readonly showNextQuote: () => void;
  readonly retry: () => void;
}

interface InternalState {
  readonly status: QuoteStatus;
  readonly quotes: readonly Quote[];
  readonly currentQuote: Quote | null;
  readonly error: QuoteError | null;
  readonly viewedCount: number;
}

function buildStateFromLoadResult(
  result: QuoteLoadResult,
  random: RandomNumberGenerator
): InternalState {
  if (!result.ok) {
    return {
      status: 'error',
      quotes: [],
      currentQuote: null,
      error: result.error,
      viewedCount: 0,
    };
  }

  if (result.quotes.length === 0) {
    return {
      status: 'empty',
      quotes: [],
      currentQuote: null,
      error: null,
      viewedCount: 0,
    };
  }

  const initialQuote = selectInitialQuote(result.quotes, random);
  if (initialQuote === null) {
    return {
      status: 'error',
      quotes: result.quotes,
      currentQuote: null,
      error: {
        code: 'SELECTION_FAILED',
        message: 'Could not select an initial quote from the collection.',
      },
      viewedCount: 0,
    };
  }

  return {
    status: 'ready',
    quotes: result.quotes,
    currentQuote: initialQuote,
    error: null,
    viewedCount: 1,
  };
}

/**
 * Manages quote loading, current quote display, non-repeating random selection,
 * and empty/error/retry states independently of UI presentation.
 */
export function useQuoteGenerator(
  options: UseQuoteGeneratorOptions = {}
): QuoteGeneratorState {
  const { loadQuotesFn = loadQuotes, random = Math.random } = options;

  const [state, setState] = useState<InternalState>(() =>
    buildStateFromLoadResult(loadQuotesFn(), random)
  );

  const showNextQuote = useCallback(() => {
    setState((previous) => {
      if (previous.status !== 'ready' || previous.quotes.length < 2) {
        return previous;
      }

      const nextQuote = selectRandomQuote(previous.quotes, {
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
            message: 'Could not select another quote from the collection.',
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
    setState((previous) => ({
      ...previous,
      status: 'loading',
      error: null,
    }));
    setState(buildStateFromLoadResult(loadQuotesFn(), random));
  }, [loadQuotesFn, random]);

  return {
    status: state.status,
    currentQuote: state.currentQuote,
    error: state.error,
    totalQuotes: state.quotes.length,
    viewedCount: state.viewedCount,
    canRequestNext: state.status === 'ready' && state.quotes.length > 1,
    isLoading: state.status === 'loading',
    showNextQuote,
    retry,
  };
}
