export const APP_STRINGS = {
  appTitle: 'Daily Quote',
  appSubtitle: 'Thoughtful words, one moment at a time',
  allCategoriesLabel: 'All',
  newQuoteButton: 'New Quote',
  copyQuoteButton: 'Copy Quote',
  copiedQuoteButton: 'Copied',
  copyingQuoteButton: 'Copying…',
  shareQuoteButton: 'Share Quote',
  sharingQuoteButton: 'Sharing…',
  retryButton: 'Try Again',
  loadingTitle: 'Finding a quote…',
  loadingMessage: 'Preparing your curated quote collection.',
  emptyTitle: 'No quotes available',
  emptyMessage: 'There are currently no valid quotes to display. Please try again shortly.',
  emptyCategoryTitle: (category: string) => `No ${category} quotes`,
  emptyCategoryMessage: (category: string) =>
    `There are no quotes in ${category} yet. Choose another category to keep reading.`,
  errorTitle: 'Unable to load quotes',
  errorFallbackMessage: 'Something went wrong while loading quotes. Please try again.',
  footerHint: 'Tap New Quote for a fresh perspective',
  singleQuoteHint: 'Only one quote is available in this view',
  copySuccessMessage: 'Quote copied to clipboard.',
  copyErrorMessage: 'Could not copy quote. Please try again.',
  shareDismissedMessage: 'Share cancelled.',
  shareErrorMessage: 'Could not share quote. Please try again.',
  a11y: {
    newQuoteLabel: 'Show a new random quote',
    newQuoteHint:
      'Displays a different quote from the active category without repeating the current one',
    copyQuoteLabel: 'Copy quote to clipboard',
    copyQuoteHint: 'Copies the current quote text and author attribution',
    shareQuoteLabel: 'Share quote',
    shareQuoteHint: 'Opens the device share sheet with the current quote and author',
    retryLabel: 'Retry loading quotes',
    retryHint: 'Attempts to reload the quote collection',
    filterBarLabel: 'Quote category filter',
    filterOptionLabel: (label: string, count: number, isSelected: boolean) =>
      `${label}, ${count} ${count === 1 ? 'quote' : 'quotes'}${isSelected ? ', selected' : ''}`,
    filterOptionHint: (label: string) =>
      label === 'All'
        ? 'Shows quotes from all categories'
        : `Shows only ${label} quotes`,
    quoteCardLabel: (text: string, author: string) => `Quote: ${text} — by ${author}`,
    collectionCounter: (shown: number, total: number, filter = 'All') =>
      filter === 'All'
        ? `Quote ${shown} viewed from ${total} available quotes`
        : `Quote ${shown} viewed from ${total} ${filter} quotes`,
  },
} as const;
