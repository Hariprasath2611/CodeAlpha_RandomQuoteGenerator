# Random Quote Generator (`CodeAlpha_RandomQuoteGenerator`)

**CodeAlpha App Development Internship — Project 2 (Day 7/22: Category Filtering, Copy and Share)**

A clean, accessible React Native mobile application built with Expo and strict TypeScript that presents curated inspirational, motivational, educational, and life-related quotes with category filtering, clipboard copying, and native sharing.

---

## Features

- **Instant quote on launch:** Displays a randomly selected quote immediately when the app opens.
- **60 curated local quotes:** Balanced across four categories — *Motivation* (15), *Education* (15), *Inspiration* (15), and *Life* (15) — with unique IDs and verified non-duplicate texts.
- **Category filtering:** Horizontal scrollable filter chips for **All** plus **Motivation**, **Education**, **Inspiration**, and **Life**, displaying quote counts per category. Selecting a category updates the displayed quote, category badge, and header counter while keeping **New Quote** scoped to the active category.
- **Non-repeating random selection:** Pressing **New Quote** selects another random quote from the active category pool without immediately repeating the current quote when two or more eligible quotes exist.
- **Copy Quote:** Copies the formatted quote text and author attribution using `expo-clipboard`, with transient success/failure feedback, automatic clearing, and in-flight guards against rapid repeated taps.
- **Share Quote:** Opens the native Android share sheet via React Native's built-in `Share` API with formatted quote text and author attribution, gracefully handling user cancellation and sharing errors.
- **Responsive quote presentation:** Supports short, medium, and long quotes with adaptive typography and scrollable overflow inside the quote card so controls stay accessible on compact Android screens.
- **Graceful state handling:** Dedicated UI states for loading, empty collections, empty categories (with one-tap **Show All Categories** recovery), and errors with retry recovery.
- **Accessibility ready:** Clear accessibility labels, hints, roles, selected/busy/disabled states, live region announcements, minimum touch target sizing (48–52dp), and high-contrast colors.
- **Decoupled, testable architecture:** Business logic, validation, filtering, clipboard/share helpers, state management, and quote data are strictly separated from UI components.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | React Native `0.88.2` + Expo SDK `58` (`~58.1.4`) |
| Language | TypeScript (`~6.0.3`, strict mode + extra safety flags) |
| Clipboard | `expo-clipboard` (`~58.0.4`) |
| Native Sharing | React Native built-in `Share` API |
| Safe Area Handling | `react-native-safe-area-context` (`~5.11.1`) |
| Status Bar | `expo-status-bar` (`~58.0.6`) |
| Testing | Jest `30`, `jest-expo` `58`, `@testing-library/react-native` `14` |
| Linting | ESLint `9` with `eslint-config-expo/flat` |
| Runtime Testing | Expo Go on physical Android device |

All runtime dependencies are Expo-compatible and validated via `expo install --check`.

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
| `npm test` | Run the Jest unit, hook, and component test suites |
| `npm run test:watch` | Run Jest in interactive watch mode |
| `npm run check:expo` | Validate dependency compatibility with the installed Expo SDK |
| `npm run export:android` | Export an Android production Hermes bundle into `dist/` |

---

## Testing & Verification

The test suite (`tests/` — 8 suites, 60 tests) covers:

1. **Quote dataset integrity (`tests/quoteData.test.ts`):** At least 50 entries, schema validity, trimmed fields, unique IDs, unique normalized texts, category coverage, and short/long quote coverage.
2. **Validation utilities (`tests/quoteValidation.test.ts`):** Text normalization, type guards, duplicate ID/text detection, malformed entry filtering, and validation reports.
3. **Selection logic (`tests/quoteSelector.test.ts`):** RNG clamping edge cases, empty and single-quote behavior, two-quote alternation, deterministic RNG injection, and 500 consecutive non-repeat trials.
4. **Category filtering (`tests/quoteFiltering.test.ts`):** `All` behavior, strict filtering per category, empty category handling, per-category counts, and non-repeating random selection within an active category.
5. **Copy & Share utilities (`tests/quoteActions.test.ts`):** Output formatting, clipboard success/false/exception handling, and native share sheet shared/dismissed/error results.
6. **Quote generator hook (`tests/useQuoteGenerator.test.ts`):** Initial quote loading, non-repeating `showNextQuote`, category switching, empty-category recovery, no-op re-selection, single-quote guard, empty state, and error recovery via `retry`.
7. **Quote actions hook (`tests/useQuoteActions.test.ts`):** Copy success/error feedback, auto-dismiss timeout, in-flight duplicate tap guards for copy and share, dismissal/error feedback, and stale feedback reset on quote change.
8. **UI components & screen (`tests/quoteComponents.test.tsx`):** `QuoteCard`, `PrimaryButton`, `CategoryFilterBar`, `QuoteActionBar`, `StateView`, and full `QuoteScreen` integration flows (filtering, empty category recovery, copy/share feedback, error recovery, and Day 6 regressions).

Run all checks before pushing:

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
├── App.tsx                         # Root SafeAreaProvider, StatusBar, and QuoteScreen entry
├── index.ts                        # Expo root component registration
├── app.json                        # Expo & Android app metadata
├── tsconfig.json                   # Strict TypeScript configuration
├── eslint.config.js                # ESLint flat config using eslint-config-expo
├── jest.config.js                  # Jest configuration using jest-expo
├── assets/                         # App icons and splash assets
├── src/
│   ├── components/
│   │   ├── CategoryFilterBar.tsx   # Scrollable accessible category filter chips with counts
│   │   ├── PrimaryButton.tsx       # Accessible reusable primary CTA button
│   │   ├── QuoteActionBar.tsx      # Copy/Share action buttons and transient feedback slot
│   │   ├── QuoteCard.tsx           # Scroll-safe quote card with adaptive long-quote typography
│   │   ├── ScreenHeader.tsx        # App title, subtitle, and active-pool counter pill
│   │   └── StateView.tsx           # Loading, empty (incl. category), and error state view
│   ├── constants/
│   │   ├── strings.ts              # Centralized UI copy and accessibility labels
│   │   └── theme.ts                # Design tokens (colors, spacing, radii, typography)
│   ├── data/
│   │   └── quotes.ts               # 60 curated, typed local quotes separated from UI
│   ├── features/
│   │   └── quotes/
│   │       ├── QuoteScreen.tsx     # Main screen integrating header, filters, card, and actions
│   │       ├── quoteSelector.ts    # Pure category filtering, counting, and random selection
│   │       └── quoteService.ts     # Data loading and typed error boundary
│   ├── hooks/
│   │   ├── useQuoteActions.ts      # Async copy/share hook with tap guards and feedback timer
│   │   └── useQuoteGenerator.ts    # State hook for filter, quote selection, and error states
│   ├── types/
│   │   └── quote.ts                # Shared strict TypeScript types and filter/action unions
│   └── utils/
│       ├── quoteActions.ts         # Quote formatting, clipboard copy, and native share helpers
│       └── quoteValidation.ts      # Validation, normalization, and duplicate detection
└── tests/
    ├── quoteActions.test.ts        # Formatting, clipboard, and share utility tests
    ├── quoteComponents.test.tsx    # Component and QuoteScreen integration tests
    ├── quoteData.test.ts           # Curated dataset validation tests
    ├── quoteFiltering.test.ts      # Category filtering and counting tests
    ├── quoteSelector.test.ts       # Pure random selector unit tests
    ├── quoteValidation.test.ts     # Validation utility unit tests
    ├── useQuoteActions.test.ts     # Copy/share hook tests with timers and tap guards
    └── useQuoteGenerator.test.ts   # Service, filter, and quote state hook tests
```

### Key Architectural Decisions

- **Pure filtering and selection:** `filterQuotesByCategory`, `countQuotesByCategory`, and `selectRandomQuote` are pure functions with injectable RNGs, keeping logic deterministic and easy to unit test.
- **No business logic in components:** UI components render state and invoke callbacks; filtering, validation, clipboard, and share logic live in `src/features/quotes/`, `src/utils/`, and `src/hooks/`.
- **Safe asynchronous actions:** `useQuoteActions` uses ref-based in-flight locks to guard against rapid repeated taps, scopes feedback to `quoteId` without cascading `useEffect` state updates, and cleans up timers on unmount.
- **Minimal Expo-compatible dependencies:** Uses only `expo-clipboard`, built-in React Native `Share`, and `react-native-safe-area-context` on top of core Expo packages.
- **Project isolation:** Built completely independently from `CodeAlpha_FlashcardQuizApp`.

---

## Current Implementation Status

### Day 6/22 — Foundation and Core Quote Experience (Complete)
- [x] Independent Expo React Native + strict TypeScript project foundation
- [x] Strongly typed `Quote` model and 60 curated unique local quotes
- [x] Pure non-repeating random quote selection logic and validation utilities
- [x] Accessible, responsive UI with loading, empty, and error/retry states
- [x] Tested on physical Android device via Expo Go and pushed to GitHub

### Day 7/22 — Category Filtering, Copy and Share (Complete — pending device re-check)
- [x] Category filtering with **All**, **Motivation**, **Education**, **Inspiration**, and **Life** plus quote counts
- [x] Active-category random selection without immediate repeats and empty-category recovery
- [x] **Copy Quote** action via `expo-clipboard` with success/failure feedback and duplicate-tap guards
- [x] **Share Quote** action via native React Native `Share` API with cancel/error handling
- [x] Updated automated test suite (8 suites, 60 passing tests), typecheck, ESLint, `expo install --check`, and Android export
- [ ] Physical Android device verification of Day 7 filtering, clipboard, and share sheet via Expo Go

---

## License

See [LICENSE](./LICENSE) for license details.
