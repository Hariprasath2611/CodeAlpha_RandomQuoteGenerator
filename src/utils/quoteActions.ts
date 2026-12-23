import * as Clipboard from 'expo-clipboard';
import { Share, type ShareContent } from 'react-native';
import { APP_STRINGS } from '../constants/strings';
import type { Quote, QuoteCopyResult, QuoteShareResult } from '../types/quote';
import { getErrorMessage } from './errorMessage';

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
        errorMessage: APP_STRINGS.clipboardFallbackError,
      };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      errorMessage: getErrorMessage(error, APP_STRINGS.clipboardFallbackError),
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
    return {
      status: 'error',
      errorMessage: getErrorMessage(error, APP_STRINGS.shareFallbackError),
    };
  }
}
