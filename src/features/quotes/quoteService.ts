import { APP_STRINGS } from '../../constants/strings';
import { LOCAL_QUOTES } from '../../data/quotes';
import type { Quote, QuoteLoadResult } from '../../types/quote';
import { getErrorMessage } from '../../utils/errorMessage';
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
          message: APP_STRINGS.invalidCollectionError,
        },
      };
    }

    const sanitizedQuotes = filterValidQuotes(source);

    return {
      ok: true,
      quotes: sanitizedQuotes,
    };
  } catch (error) {
    return {
      ok: false,
      error: {
        code: 'LOAD_FAILED',
        message: getErrorMessage(error, APP_STRINGS.unexpectedLoadError),
      },
    };
  }
}
