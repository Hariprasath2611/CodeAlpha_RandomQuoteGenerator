import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_STRINGS } from '../constants/strings';
import type {
  Quote,
  QuoteActionFeedback,
  QuoteCopyResult,
  QuoteShareResult,
} from '../types/quote';
import { copyQuoteToClipboard, shareQuote } from '../utils/quoteActions';

const DEFAULT_FEEDBACK_DURATION_MS = 2600;

export interface UseQuoteActionsOptions {
  readonly quoteId?: string | null;
  readonly copyFn?: (quote: Quote) => Promise<QuoteCopyResult>;
  readonly shareFn?: (quote: Quote) => Promise<QuoteShareResult>;
  readonly feedbackDurationMs?: number;
}

export interface QuoteActionsState {
  readonly isCopying: boolean;
  readonly isSharing: boolean;
  readonly feedback: QuoteActionFeedback | null;
  readonly didCopyCurrentQuote: boolean;
  readonly copyQuote: (quote: Quote) => Promise<void>;
  readonly shareCurrentQuote: (quote: Quote) => Promise<void>;
  readonly clearFeedback: () => void;
}

interface ScopedFeedbackState {
  readonly quoteId: string | null;
  readonly feedback: QuoteActionFeedback | null;
  readonly didCopy: boolean;
}

const EMPTY_FEEDBACK_STATE: ScopedFeedbackState = {
  quoteId: null,
  feedback: null,
  didCopy: false,
};

/**
 * Manages asynchronous copy and share actions with in-flight tap guards,
 * transient status feedback, and safe unmount/quote-change cleanup.
 */
export function useQuoteActions(
  options: UseQuoteActionsOptions = {}
): QuoteActionsState {
  const {
    quoteId = null,
    copyFn = copyQuoteToClipboard,
    shareFn = shareQuote,
    feedbackDurationMs = DEFAULT_FEEDBACK_DURATION_MS,
  } = options;

  const [isCopying, setIsCopying] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [scopedState, setScopedState] =
    useState<ScopedFeedbackState>(EMPTY_FEEDBACK_STATE);

  const copyLockRef = useRef(false);
  const shareLockRef = useRef(false);
  const mountedRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showTransientFeedback = useCallback(
    (targetQuoteId: string, nextFeedback: QuoteActionFeedback, didCopy = false) => {
      clearTimer();
      setScopedState({
        quoteId: targetQuoteId,
        feedback: nextFeedback,
        didCopy,
      });

      timerRef.current = setTimeout(() => {
        if (!mountedRef.current) {
          return;
        }
        setScopedState(EMPTY_FEEDBACK_STATE);
        timerRef.current = null;
      }, feedbackDurationMs);
    },
    [clearTimer, feedbackDurationMs]
  );

  const clearFeedback = useCallback(() => {
    clearTimer();
    setScopedState(EMPTY_FEEDBACK_STATE);
  }, [clearTimer]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimer();
    };
  }, [clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [quoteId, clearTimer]);

  const copyQuote = useCallback(
    async (quote: Quote) => {
      if (copyLockRef.current) {
        return;
      }

      copyLockRef.current = true;
      setIsCopying(true);
      clearFeedback();

      try {
        const result = await copyFn(quote);
        if (!mountedRef.current) {
          return;
        }

        if (result.ok) {
          showTransientFeedback(
            quote.id,
            {
              kind: 'success',
              message: APP_STRINGS.copySuccessMessage,
            },
            true
          );
        } else {
          showTransientFeedback(quote.id, {
            kind: 'error',
            message: APP_STRINGS.copyErrorMessage,
          });
        }
      } catch {
        if (!mountedRef.current) {
          return;
        }
        showTransientFeedback(quote.id, {
          kind: 'error',
          message: APP_STRINGS.copyErrorMessage,
        });
      } finally {
        copyLockRef.current = false;
        if (mountedRef.current) {
          setIsCopying(false);
        }
      }
    },
    [clearFeedback, copyFn, showTransientFeedback]
  );

  const shareCurrentQuote = useCallback(
    async (quote: Quote) => {
      if (shareLockRef.current) {
        return;
      }

      shareLockRef.current = true;
      setIsSharing(true);
      clearFeedback();

      try {
        const result = await shareFn(quote);
        if (!mountedRef.current) {
          return;
        }

        if (result.status === 'dismissed') {
          showTransientFeedback(quote.id, {
            kind: 'info',
            message: APP_STRINGS.shareDismissedMessage,
          });
        } else if (result.status === 'error') {
          showTransientFeedback(quote.id, {
            kind: 'error',
            message: APP_STRINGS.shareErrorMessage,
          });
        } else {
          clearFeedback();
        }
      } catch {
        if (!mountedRef.current) {
          return;
        }
        showTransientFeedback(quote.id, {
          kind: 'error',
          message: APP_STRINGS.shareErrorMessage,
        });
      } finally {
        shareLockRef.current = false;
        if (mountedRef.current) {
          setIsSharing(false);
        }
      }
    },
    [clearFeedback, shareFn, showTransientFeedback]
  );

  const matchesCurrentQuote = scopedState.quoteId === quoteId;

  return {
    isCopying,
    isSharing,
    feedback: matchesCurrentQuote ? scopedState.feedback : null,
    didCopyCurrentQuote: matchesCurrentQuote && scopedState.didCopy,
    copyQuote,
    shareCurrentQuote,
    clearFeedback,
  };
}
