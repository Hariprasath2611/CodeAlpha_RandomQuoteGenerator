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
  saveFavoriteButton: 'Save',
  savedFavoriteButton: 'Saved',
  removeFavoriteButton: 'Remove',
  favoritesTabLabel: 'Favorites',
  quotesTabLabel: 'Quotes',
  favoritesScreenTitle: 'Favorites',
  favoritesScreenSubtitle: 'Quotes you have saved for later',
  favoritesLoadingTitle: 'Loading favorites…',
  favoritesLoadingMessage: 'Reading your saved quotes from device storage.',
  favoritesEmptyTitle: 'No favorites yet',
  favoritesEmptyMessage:
    'Tap Save on any quote you love and it will appear here for quick access anytime.',
  browseQuotesButton: 'Browse Quotes',
  showAllCategoriesButton: 'Show All Categories',
  favoritesStorageWarningTitle: 'Storage notice',
  favoritesCorruptedMessage:
    'Some previously saved favorites could not be read. New favorites you save will be stored safely.',
  favoritesWriteErrorMessage:
    'Could not save your favorites change. Please try again.',
  favoritesRetrySaveButton: 'Retry Save',
  dismissWarningButton: 'Dismiss',
  errorBoundaryTitle: 'Something went wrong',
  errorBoundaryMessage:
    'An unexpected display error occurred. Tap Try Again to reload the screen safely.',
  invalidCollectionError: 'Quote source data is not a valid list.',
  unexpectedLoadError: 'An unexpected error occurred while loading quotes.',
  clipboardFallbackError: 'Unable to copy quote to clipboard.',
  shareFallbackError: 'Unable to open share sheet.',
  corruptedFavoritesReadError:
    'Saved favorites could not be read because the data is corrupted.',
  corruptedFavoritesSchemaError:
    'Saved favorites data has an unexpected format.',
  unsupportedFavoritesVersionError:
    'Saved favorites data version is unsupported.',
  readFavoritesFallbackError:
    'Unable to load saved favorites from device storage.',
  writeFavoritesFallbackError:
    'Unable to save favorites to device storage.',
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
    retrySaveLabel: 'Retry saving favorites',
    retrySaveHint: 'Attempts to save your current favorites list to device storage',
    dismissWarningLabel: 'Dismiss storage notice',
    dismissWarningHint: 'Hides this storage notice banner',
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
    saveFavoriteLabel: 'Save quote to favorites',
    saveFavoriteHint: 'Bookmarks this quote in your Favorites list',
    removeFavoriteLabel: 'Remove quote from favorites',
    removeFavoriteHint: 'Removes this quote from your Favorites list',
    removeSavedQuoteLabel: (author: string) =>
      `Remove saved quote by ${author} from favorites`,
    quotesTabLabel: 'Quotes tab',
    quotesTabHint: 'Switches to the quote generator screen',
    favoritesTabLabel: (count: number) =>
      `Favorites tab, ${count} ${count === 1 ? 'saved quote' : 'saved quotes'}`,
    favoritesTabHint: 'Switches to your saved favorite quotes screen',
    favoritesCounter: (count: number) =>
      `${count} ${count === 1 ? 'saved quote' : 'saved quotes'}`,
  },
} as const;
