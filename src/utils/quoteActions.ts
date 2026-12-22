import * as Clipboard from 'expo-clipboard';
import { Share, type ShareContent } from 'react-native';
import type { Quote, QuoteCopyResult, QuoteShareResult } from '../types/quote';

export type ClipboardWriter = (text: string) => Promise<boolean>;
export interface QuoteShareResponse {
  readonly action: string;
}
export type QuoteSharer = (content: ShareContent) => Promise<QuoteShareResponse>;

/**
 * Formats a quote with clear author attribution for clipboard copy and native sharing.
 */
export function formatQuoteForOutput(quote: Quote): string {
  return `“${quote.text}”\n— ${quote.author}`;
}

/**
 * Copies the formatted quote to the device clipboard without throwing on failure.
 */
export async function copyQuoteToClipboard(
  quote: Quote,
  writer: ClipboardWriter = (text) => Clipboard.setStringAsync(text)
): Promise<QuoteCopyResult> {
  try {
    const formatted = formatQuoteForOutput(quote);
    const copied = await writer(formatted);

    if (!copied) {
      return {
        ok: false,
        errorMessage: 'Unable to copy quote to clipboard.',
      };
    }

    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error && error.message.trim().length > 0
        ? error.message
        : 'Unable to copy quote to clipboard.';

    return {
      ok: false,
      errorMessage: message,
    };
  }
}

/**
 * Opens the platform native share sheet with the formatted quote.
 * Distinguishes sharing, user cancellation, and unexpected failures safely.
 */
export async function shareQuote(
  quote: Quote,
  sharer: QuoteSharer = (content) => Share.share(content)
): Promise<QuoteShareResult> {
  try {
    const formatted = formatQuoteForOutput(quote);
    const result = await sharer({
      title: `Quote by ${quote.author}`,
      message: formatted,
    });

    if (result.action === Share.dismissedAction) {
      return { status: 'dismissed' };
    }

    return { status: 'shared' };
  } catch (error) {
    const message =
      error instanceof Error && error.message.trim().length > 0
        ? error.message
        : 'Unable to open share sheet.';

    return {
      status: 'error',
      errorMessage: message,
    };
  }
}
