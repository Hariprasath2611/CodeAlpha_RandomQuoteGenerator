# Random Quote Generator (`CodeAlpha_RandomQuoteGenerator`)

**CodeAlpha App Development Internship — Project 2 (Day 9/22: Quality, Bug Fixes, and Completeness)**

A clean, accessible React Native mobile application built with Expo and strict TypeScript that presents curated inspirational, motivational, educational, and life-related quotes with category filtering, clipboard copying, native sharing, and a persistent Favorites system.

---

## Features

- **Instant quote on launch:** Displays a randomly selected quote immediately when the app opens.
- **60 curated local quotes:** Balanced across four categories — *Motivation* (15), *Education* (15), *Inspiration* (15), and *Life* (15) — with unique IDs and verified non-duplicate texts.
- **Category filtering:** Horizontal scrollable filter chips for **All** plus **Motivation**, **Education**, **Inspiration**, and **Life**, displaying quote counts per category. Selecting a category updates the displayed quote, category badge, and header counter while keeping **New Quote** scoped to the active category.
- **Non-repeating random selection:** Pressing **New Quote** selects another random quote from the active category pool without immediately repeating the current quote when two or more eligible quotes exist.
- **Copy Quote:** Copies the formatted quote text and author attribution using `expo-clipboard`, with transient success/failure feedback, automatic clearing, and in-flight guards against rapid repeated taps.
- **Share Quote:** Opens the native Android share sheet via React Native's built-in `Share` API with formatted quote text and author attribution, gracefully handling user cancellation and sharing errors.
- **Favorites System:**
  - **Save / Saved toggle:** Bookmark button directly on the quote card clearly indicates saved state (`☆ Save` / `★ Saved`) and prevents duplicates.
  - **Dedicated Favorites screen:** Accessible via a lightweight two-tab bottom navigation bar (**Quotes** / **Favorites** with live count badge). Displays saved quotes with author, category badge, and a one-tap **Remove** button.
  - **Empty state & quick navigation:** Helpful empty-state message with a **Browse Quotes** button that returns directly to the quote generator while preserving your active category and current quote.
  - **Live synchronization:** Saving or removing a quote updates both screens and the tab badge immediately through `FavoritesContext`.
- **Persistent local storage:** Saves favorites locally with `@react-native-async-storage/async-storage` under a versioned payload (`@random_quote_generator/favorites_v1`, `version: 1`) with corruption recovery, hydration guards, and serialized write queuing to prevent race conditions or accidental data loss.
- **Responsive & accessible UI:** Adaptive long-quote typography, scrollable quote card overflow, minimum 48–52dp touch targets, accessible roles/labels/hints/states (`selected`, `busy`, `disabled`), and live region announcements.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | React Native `0.88.2` + Expo SDK `58` (`~58.1.4`) |
| Language | TypeScript (`~6.0.3`, strict mode + extra safety flags) |
| Local Persistence | `@react-native-async-storage/async-storage` (`2.2.0`) |
| Clipboard | `expo-clipboard` (`~58.0.4`) |
| Native Sharing | React Native built-in `Share` API |
| Safe Area Handling | `react-native-safe-area-context` (`~5.11.1`) |
| Status Bar | `expo-status-bar` (`~58.0.6`) |
| Testing | Jest `30`, `jest-expo` `58`, `@testing-library/react-native` `14` |
| Linting | ESLint `9` with `eslint-config-expo/flat` |
| Runtime Testing | Expo Go on physical Android device |

All runtime dependencies are Expo-compatible and validated via `expo install --check`.

---

## Storage Implementation

Favorites persistence is isolated in `src/features/favorites/favoritesStorage.ts` and managed globally by `FavoritesProvider` (`src/features/favorites/FavoritesContext.tsx`):

- **Storage key:** `@random_quote_generator/favorites_v1`
- **Schema format:** `{ version: 1, favorites: FavoriteQuote[] }` where each entry extends `Quote` with a `savedAt` ISO timestamp.
- **Validation & recovery:** On hydration, the stored JSON is parsed safely and each entry is validated with `isValidFavoriteQuote` (reusing `isValidQuote`) and deduplicated by ID.
  - Missing key → returns an empty list cleanly.
  - Partial malformed entries → drops invalid/duplicate items, keeps all valid saved quotes, and surfaces a non-blocking storage notice.
  - Unparseable JSON, unsupported schema version, or read error → returns a typed error and **never** overwrites the existing stored data automatically.
- **Data-loss prevention:** Mutations are ignored until hydration completes (`isHydratedRef`), writes are serialized through a sequential promise queue (`writeQueueRef`) backed by a live ref snapshot (`favoritesRef`), and retrying a failed write invokes `retrySave()` to persist in-memory favorites rather than overwriting them via `retryHydration()`.
- **Testability:** Both `loadFavorites`/`saveFavorites` and `FavoritesProvider` accept an injectable `FavoritesStorageDriver`, keeping tests fast and deterministic without relying on device storage.

---

## Getting Started

### Prerequisites

- Node.js (v20+ recommended; verified with `v24.14.0`)
- npm (verified with `11.12.0`)
- [Expo Go](https://expo.dev/go) installed on an Android device (for physical device testing)

### Installation

```bash
git clone https://github.com/Hariprasath2611/CodeAlpha_RandomQuoteGenerator.git
cd CodeAlpha_RandomQuoteGenerator
npm install
```

---

## Development Commands

| Command | Description |
| --- | --- |
| `npm start` | Start the Expo development server (scan QR code in Expo Go) |
| `npm run android` | Start Expo targeting an Android device or emulator |
| `npm run ios` | Start Expo targeting iOS (requires macOS / Expo Go) |
| `npm run web` | Start Expo for web |
| `npm run typecheck` | Run strict TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run the Jest unit, hook, storage, and component test suites |
| `npm run test:watch` | Run Jest in interactive watch mode |
| `npm run check:expo` | Validate dependency compatibility with the installed Expo SDK |
| `npm run export:android` | Export an Android production Hermes bundle into `dist/` |

---

## Testing & Verification

The test suite (`tests/` — **12 suites, 83 tests**) covers:

1. **Quote dataset integrity (`tests/quoteData.test.ts`):** 60 curated entries, schema validity, unique IDs, unique normalized texts, category balance, and short/long quote coverage.
2. **Validation utilities (`tests/quoteValidation.test.ts`):** Text normalization, type guards, duplicate ID/text detection, malformed entry filtering, and validation reports.
3. **Selection logic (`tests/quoteSelector.test.ts`):** RNG clamping edge cases, empty/single-quote behavior, two-quote alternation, deterministic RNG injection, and 500 consecutive non-repeat trials.
4. **Category filtering (`tests/quoteFiltering.test.ts`):** `All` behavior, strict per-category filtering, empty category handling, counts, and non-repeating selection within an active category.
5. **Copy & Share utilities (`tests/quoteActions.test.ts`):** Formatting, clipboard success/false/exception handling, and native share sheet shared/dismissed/error results.
6. **Quote generator hook (`tests/useQuoteGenerator.test.ts`):** Initial quote load, non-repeating `showNextQuote`, category switching, empty-category recovery, single-quote guard, empty state, and error recovery.
7. **Quote actions hook (`tests/useQuoteActions.test.ts`):** Copy success/error feedback, auto-dismiss timeout, in-flight duplicate tap guards, share dismissal/error feedback, and quote-change cleanup.
8. **Favorites logic (`tests/favoritesLogic.test.ts`):** Checking, adding (newest first), duplicate prevention, removing, toggling, and deduplicating favorite entries.
9. **Favorites storage (`tests/favoritesStorage.test.ts`):** Save/load round-trips, missing key handling, corrupted JSON protection (no overwrite), schema version rejection, partial entry recovery, and read/write failure handling.
10. **Favorites integration & sync (`tests/favoritesIntegration.test.tsx`):** Saving on `QuoteScreen`, displaying on `FavoritesScreen`, removing & syncing back, simulated app restart persistence, empty state navigation, and corrupted storage warning UI.
11. **UI components & regressions (`tests/quoteComponents.test.tsx`):** `QuoteCard`, `PrimaryButton`, `CategoryFilterBar`, `QuoteActionBar`, `StateView`, and full `QuoteScreen` integration flows covering Day 6 & Day 7 functionality.
12. **Day 9 regressions (`tests/day9Regressions.test.tsx`):** `WRITE_FAILED` `retrySave()` preservation, `READ_FAILED` hydration recovery, Android `BackHandler` behavior, hidden-tab accessibility hiding, stale feedback clearing, synchronous loader throws, `CategoryBadge`, multi-line feedback wrapping, and centralized empty-category labels.

Run all checks:

```bash
npm test
npm run typecheck
npm run lint
npm run check:expo
npm run export:android
```

---

## Project Architecture

```text
CodeAlpha_RandomQuoteGenerator/
├── App.tsx                             # Root providers and two-tab Quotes / Favorites shell
├── index.ts                            # Expo root component registration
├── app.json                            # Expo & Android app metadata
├── tsconfig.json                       # Strict TypeScript configuration
├── eslint.config.js                    # ESLint flat config using eslint-config-expo
├── jest.config.js                      # Jest configuration using jest-expo
├── jest.setup.js                       # Official AsyncStorage Jest mock registration
├── assets/                             # App icons and splash assets
├── src/
│   ├── components/
│   │   ├── BottomTabBar.tsx            # Accessible two-tab bar with live favorites badge
│   │   ├── CategoryBadge.tsx           # Shared reusable category pill badge
│   │   ├── CategoryFilterBar.tsx       # Scrollable category filter chips with counts
│   │   ├── FavoriteQuoteCard.tsx       # Saved quote card with category and Remove action
│   │   ├── PrimaryButton.tsx           # Accessible reusable primary CTA button
│   │   ├── QuoteActionBar.tsx          # Copy/Share action buttons and feedback slot
│   │   ├── QuoteCard.tsx               # Scroll-safe quote card with Save/Saved toggle
│   │   ├── ScreenHeader.tsx            # App title, subtitle, and counter pill
│   │   └── StateView.tsx               # Loading, empty, and error state view
│   ├── constants/
│   │   ├── strings.ts                  # Centralized UI copy and accessibility labels
│   │   └── theme.ts                    # Design tokens (colors, spacing, radii, typography)
│   ├── data/
│   │   └── quotes.ts                   # 60 curated, typed local quotes separated from UI
│   ├── features/
│   │   ├── favorites/
│   │   │   ├── FavoritesContext.tsx    # Synchronized persisted state provider & hook
│   │   │   ├── FavoritesScreen.tsx     # Dedicated Favorites list & empty/warning UI
│   │   │   ├── favoritesLogic.ts       # Pure add/remove/toggle/dedupe helpers
│   │   │   └── favoritesStorage.ts     # Versioned AsyncStorage load/save & recovery
│   │   └── quotes/
│   │       ├── QuoteScreen.tsx         # Main screen with filter, card, save, copy & share
│   │       ├── quoteSelector.ts        # Pure category filtering, counts & random selection
│   │       └── quoteService.ts         # Data loading and typed error boundary
│   ├── hooks/
│   │   ├── useQuoteActions.ts          # Async copy/share hook with tap guards and timer
│   │   └── useQuoteGenerator.ts        # State hook for filter, selection, and error states
│   ├── types/
│   │   ├── favorite.ts                 # FavoriteQuote, storage driver, and error types
│   │   └── quote.ts                    # Quote, category, filter, and action result types
│   └── utils/
│       ├── quoteActions.ts             # Formatting, clipboard copy, and native share helpers
│       └── quoteValidation.ts          # Validation, normalization, and duplicate detection
└── tests/
    ├── day9Regressions.test.tsx        # Day 9 bug fixes, back-handler, and a11y regressions
    ├── favoritesIntegration.test.tsx   # Sync, restart persistence, and corruption UI tests
    ├── favoritesLogic.test.ts          # Pure favorites manipulation unit tests
    ├── favoritesStorage.test.ts        # Storage schema, recovery, and error unit tests
    ├── quoteActions.test.ts            # Formatting, clipboard, and share utility tests
    ├── quoteComponents.test.tsx        # Component and QuoteScreen integration tests
    ├── quoteData.test.ts               # Curated dataset validation tests
    ├── quoteFiltering.test.ts          # Category filtering and counting tests
    ├── quoteSelector.test.ts           # Pure random selector unit tests
    ├── quoteValidation.test.ts         # Validation utility unit tests
    ├── useQuoteActions.test.ts         # Copy/share hook tests with timers and tap guards
    └── useQuoteGenerator.test.ts       # Service, filter, and quote state hook tests
```

---

## Current Implementation Status

### Day 6/22 — Foundation and Core Quote Experience (Complete)
- [x] Independent Expo React Native + strict TypeScript project foundation
- [x] Typed `Quote` model, 60 unique local quotes, pure non-repeating selection, accessible UI
- [x] Verified on physical Android device via Expo Go and pushed to GitHub

### Day 7/22 — Category Filtering, Copy and Share (Complete)
- [x] Category filtering (**All**, **Motivation**, **Education**, **Inspiration**, **Life**) with counts and empty-category recovery
- [x] **Copy Quote** via `expo-clipboard` and **Share Quote** via built-in React Native `Share` API
- [x] Verified with automated tests, strict TS, ESLint, `expo install --check`, and Android export

### Day 8/22 — Favorites System (Complete)
- [x] Favorite/bookmark toggle (`☆ Save` / `★ Saved`) on `QuoteCard` with duplicate prevention
- [x] Versioned persistent local storage via `@react-native-async-storage/async-storage` with corruption safety and serialized write queue
- [x] Dedicated **Favorites** screen with saved quote cards, category & author details, **Remove** action, empty state, and storage warning banner
- [x] Live synchronization across **Quotes** and **Favorites** tabs via `FavoritesContext`
- [x] Tested on physical Android device via Expo Go

### Day 9/22 — Quality, Bug Fixes, and Completeness (Complete — pending device re-check)
- [x] Fixed `WRITE_FAILED` retry data-loss risk by adding `retrySave()` (separate from `retryHydration()`)
- [x] Extracted shared `CategoryBadge` component to remove UI duplication across cards
- [x] Added Android `BackHandler` navigation (Favorites → Quotes) and hidden-tab TalkBack guards
- [x] Improved touch targets (`hitSlop`), counter pill non-wrapping, multi-line feedback wrapping, and live-region placement
- [x] Cleared stale copy/share feedback on quote/filter change and at the start of fresh actions
- [x] Hardened `useQuoteGenerator` loader error boundary and centralized `APP_STRINGS.showAllCategoriesButton`
- [x] Automated verification: 12 suites / 83 passing tests, strict TypeScript, ESLint, `expo install --check`, and Android export
- [ ] Physical Android device verification checklist (see below)

### Manual Android Device Checklist (Expo Go)
1. Launch app and confirm immediate quote display with crisp counter pill on narrow screen widths.
2. Switch category chips (`All`, `Motivation`, `Education`, `Inspiration`, `Life`) and verify counter updates and **New Quote** stays within the active category without immediate repeat.
3. Tap **Copy Quote**, paste into another app to verify text + author, then tap **New Quote** and verify feedback clears immediately (no stale `"Copied"` label).
4. Tap **Share Quote**, cancel the Android share sheet, confirm info message wraps cleanly without truncation, then share successfully.
5. Save multiple quotes (`☆ Save` → `★ Saved`), switch to **Favorites**, press the Android hardware/gesture Back button and verify it returns to **Quotes** instead of exiting the app.
6. Remove a favorite on **Favorites**, force-close and reopen Expo Go, and confirm remaining favorites persist while removed items stay removed.
7. Optionally enable Android **TalkBack** / increased font size and verify tab focus does not reach hidden **Quotes** controls when **Favorites** is active.

---

## License

See [LICENSE](./LICENSE) for license details.
