export const APP_STRINGS = {
  appTitle: 'Daily Quote',
  appSubtitle: 'Thoughtful words, one moment at a time',
  newQuoteButton: 'New Quote',
  retryButton: 'Try Again',
  loadingTitle: 'Finding a quote…',
  loadingMessage: 'Preparing your curated quote collection.',
  emptyTitle: 'No quotes available',
  emptyMessage: 'There are currently no valid quotes to display. Please try again shortly.',
  errorTitle: 'Unable to load quotes',
  errorFallbackMessage: 'Something went wrong while loading quotes. Please try again.',
  footerHint: 'Tap New Quote for a fresh perspective',
  singleQuoteHint: 'Only one quote is currently available',
  a11y: {
    newQuoteLabel: 'Show a new random quote',
    newQuoteHint: 'Displays a different quote from the collection without repeating the current one',
    retryLabel: 'Retry loading quotes',
    retryHint: 'Attempts to reload the quote collection',
    quoteCardLabel: (text: string, author: string) => `Quote: ${text} — by ${author}`,
    collectionCounter: (shown: number, total: number) =>
      `Quote ${shown} viewed from ${total} available quotes`,
  },
} as const;
