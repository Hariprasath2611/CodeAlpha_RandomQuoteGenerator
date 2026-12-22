import { LOCAL_QUOTES } from '../../data/quotes';
import type { Quote, QuoteLoadResult } from '../../types/quote';
import { filterValidQuotes } from '../../utils/quoteValidation';

/**
 * Loads and validates the quote collection, isolating data access
 * and error handling from React hooks and UI components.
 */
export function loadQuotes(source: readonly Quote[] = LOCAL_QUOTES): QuoteLoadResult {
  try {
    if (!Array.isArray(source)) {
      return {
        ok: false,
        error: {
          code: 'INVALID_COLLECTION',
          message: 'Quote source data is not a valid list.',
        },
      };
    }

    const sanitizedQuotes = filterValidQuotes(source);

    return {
      ok: true,
      quotes: sanitizedQuotes,
    };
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
