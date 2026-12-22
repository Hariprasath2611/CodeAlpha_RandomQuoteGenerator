import { Share } from 'react-native';
import type { Quote } from '../src/types/quote';
import {
  copyQuoteToClipboard,
  formatQuoteForOutput,
  shareQuote,
} from '../src/utils/quoteActions';

const SAMPLE_QUOTE: Quote = {
  id: 'act-1',
  text: 'Start where you are. Use what you have. Do what you can.',
  author: 'Arthur Ashe',
  category: 'Motivation',
};

describe('quoteActions utilities', () => {
  it('formats quote text and author attribution consistently', () => {
    expect(formatQuoteForOutput(SAMPLE_QUOTE)).toBe(
      '“Start where you are. Use what you have. Do what you can.”\n— Arthur Ashe'
    );
  });

  it('copies formatted quote successfully via clipboard writer', async () => {
    const writer = jest.fn<Promise<boolean>, [string]>().mockResolvedValue(true);

    const result = await copyQuoteToClipboard(SAMPLE_QUOTE, writer);

    expect(writer).toHaveBeenCalledTimes(1);
    expect(writer).toHaveBeenCalledWith(formatQuoteForOutput(SAMPLE_QUOTE));
    expect(result).toEqual({ ok: true });
  });

  it('returns failure result when clipboard writer returns false', async () => {
    const writer = jest.fn<Promise<boolean>, [string]>().mockResolvedValue(false);

    const result = await copyQuoteToClipboard(SAMPLE_QUOTE, writer);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errorMessage).toContain('clipboard');
    }
  });

  it('handles clipboard exceptions safely without throwing', async () => {
    const writer = jest
      .fn<Promise<boolean>, [string]>()
      .mockRejectedValue(new Error('Clipboard unavailable'));

    const result = await copyQuoteToClipboard(SAMPLE_QUOTE, writer);

    expect(result).toEqual({
      ok: false,
      errorMessage: 'Clipboard unavailable',
    });
  });

  it('handles non-Error clipboard rejections safely', async () => {
    const writer = jest
      .fn<Promise<boolean>, [string]>()
      .mockRejectedValue('unknown failure');

    const result = await copyQuoteToClipboard(SAMPLE_QUOTE, writer);

    expect(result.ok).toBe(false);
  });

  it('shares quote via native share API and reports shared status', async () => {
    const sharer = jest.fn().mockResolvedValue({ action: Share.sharedAction });

    const result = await shareQuote(SAMPLE_QUOTE, sharer);

    expect(sharer).toHaveBeenCalledWith({
      title: `Quote by ${SAMPLE_QUOTE.author}`,
      message: formatQuoteForOutput(SAMPLE_QUOTE),
    });
    expect(result).toEqual({ status: 'shared' });
  });

  it('reports dismissed status when user cancels the share sheet', async () => {
    const sharer = jest.fn().mockResolvedValue({ action: Share.dismissedAction });

    const result = await shareQuote(SAMPLE_QUOTE, sharer);

    expect(result).toEqual({ status: 'dismissed' });
  });

  it('returns error status when sharing throws', async () => {
    const sharer = jest.fn().mockRejectedValue(new Error('Share sheet failed'));

    const result = await shareQuote(SAMPLE_QUOTE, sharer);

    expect(result).toEqual({
      status: 'error',
      errorMessage: 'Share sheet failed',
    });
  });
});
