import { act, renderHook } from '@testing-library/react-native';
import { APP_STRINGS } from '../src/constants/strings';
import { useQuoteActions } from '../src/hooks/useQuoteActions';
import type { Quote, QuoteCopyResult, QuoteShareResult } from '../src/types/quote';

const QUOTE_ONE: Quote = {
  id: 'qa-1',
  text: 'Action is the foundational key to all success.',
  author: 'Pablo Picasso',
  category: 'Motivation',
};

describe('useQuoteActions hook', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows success feedback after copying and clears it after timeout', async () => {
    const copyFn = jest.fn<Promise<QuoteCopyResult>, [Quote]>().mockResolvedValue({
      ok: true,
    });

    const { result } = await renderHook(() =>
      useQuoteActions({
        quoteId: QUOTE_ONE.id,
        copyFn,
        feedbackDurationMs: 2000,
      })
    );

    await act(async () => {
      await result.current.copyQuote(QUOTE_ONE);
    });

    expect(result.current.didCopyCurrentQuote).toBe(true);
    expect(result.current.feedback).toEqual({
      kind: 'success',
      message: APP_STRINGS.copySuccessMessage,
    });

    await act(async () => {
      jest.advanceTimersByTime(2000);
    });

    expect(result.current.didCopyCurrentQuote).toBe(false);
    expect(result.current.feedback).toBeNull();
  });

  it('shows error feedback when copy fails', async () => {
    const copyFn = jest.fn<Promise<QuoteCopyResult>, [Quote]>().mockResolvedValue({
      ok: false,
      errorMessage: 'Failed',
    });

    const { result } = await renderHook(() =>
      useQuoteActions({ quoteId: QUOTE_ONE.id, copyFn })
    );

    await act(async () => {
      await result.current.copyQuote(QUOTE_ONE);
    });

    expect(result.current.didCopyCurrentQuote).toBe(false);
    expect(result.current.feedback).toEqual({
      kind: 'error',
      message: APP_STRINGS.copyErrorMessage,
    });
  });

  it('guards against rapid repeated copy taps while a copy is in flight', async () => {
    let resolveCopy: ((value: QuoteCopyResult) => void) | undefined;
    const copyFn = jest.fn<Promise<QuoteCopyResult>, [Quote]>(
      () =>
        new Promise((resolve) => {
          resolveCopy = resolve;
        })
    );

    const { result } = await renderHook(() =>
      useQuoteActions({ quoteId: QUOTE_ONE.id, copyFn })
    );

    await act(async () => {
      const first = result.current.copyQuote(QUOTE_ONE);
      const second = result.current.copyQuote(QUOTE_ONE);
      resolveCopy?.({ ok: true });
      await Promise.all([first, second]);
    });

    expect(copyFn).toHaveBeenCalledTimes(1);
    expect(result.current.isCopying).toBe(false);
    expect(result.current.didCopyCurrentQuote).toBe(true);
  });

  it('handles share dismissal, error, and in-flight duplicate taps safely', async () => {
    let resolveShare: ((value: QuoteShareResult) => void) | undefined;
    const shareFn = jest.fn<Promise<QuoteShareResult>, [Quote]>(
      () =>
        new Promise((resolve) => {
          resolveShare = resolve;
        })
    );

    const { result } = await renderHook(() =>
      useQuoteActions({ quoteId: QUOTE_ONE.id, shareFn })
    );

    await act(async () => {
      const first = result.current.shareCurrentQuote(QUOTE_ONE);
      const second = result.current.shareCurrentQuote(QUOTE_ONE);
      resolveShare?.({ status: 'dismissed' });
      await Promise.all([first, second]);
    });

    expect(shareFn).toHaveBeenCalledTimes(1);
    expect(result.current.isSharing).toBe(false);
    expect(result.current.feedback).toEqual({
      kind: 'info',
      message: APP_STRINGS.shareDismissedMessage,
    });

    shareFn.mockResolvedValueOnce({ status: 'error', errorMessage: 'Oops' });

    await act(async () => {
      await result.current.shareCurrentQuote(QUOTE_ONE);
    });

    expect(result.current.feedback).toEqual({
      kind: 'error',
      message: APP_STRINGS.shareErrorMessage,
    });
  });

  it('hides stale feedback immediately when quoteId changes', async () => {
    const copyFn = jest.fn<Promise<QuoteCopyResult>, [Quote]>().mockResolvedValue({
      ok: true,
    });

    const { result, rerender } = await renderHook(
      ({ quoteId }: { quoteId: string }) => useQuoteActions({ quoteId, copyFn }),
      { initialProps: { quoteId: 'qa-1' } }
    );

    await act(async () => {
      await result.current.copyQuote(QUOTE_ONE);
    });

    expect(result.current.feedback).not.toBeNull();

    await rerender({ quoteId: 'qa-2' });

    expect(result.current.feedback).toBeNull();
    expect(result.current.didCopyCurrentQuote).toBe(false);
  });
});
