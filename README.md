# Random Quote Generator (`CodeAlpha_RandomQuoteGenerator`)

**CodeAlpha App Development Internship — Project 2 (Day 10/22: Final Polish & Submission Readiness)**

A clean, accessible, strictly typed React Native mobile application built with Expo that presents curated inspirational, motivational, educational, and life-related quotes with category filtering, clipboard copying, native sharing, and a persistent Favorites system.

---

## Features

- **Instant quote on launch:** Displays a randomly selected quote immediately when the app opens.
- **60 curated local quotes:** Balanced across four categories — *Motivation* (15), *Education* (15), *Inspiration* (15), and *Life* (15) — with unique IDs and verified non-duplicate texts.
- **Category filtering:** Horizontal scrollable filter chips for **All** plus **Motivation**, **Education**, **Inspiration**, and **Life**, displaying quote counts per category. Selecting a category updates the displayed quote, category badge, and header counter while keeping **New Quote** scoped to the active category.
- **Non-repeating random selection:** Pressing **New Quote** selects another random quote from the active category pool without immediately repeating the current quote when two or more eligible quotes exist.
- **Copy Quote:** Copies the formatted quote text and author attribution (`“<text>”\n— <author>`) using `expo-clipboard`, with transient success/failure feedback, stale-feedback cleanup on navigation, and in-flight guards against rapid repeated taps.
- **Share Quote:** Opens the native Android share sheet via React Native's built-in `Share` API with formatted quote text and author attribution, gracefully handling user cancellation and sharing errors.
- **Favorites System:**
  - **Save / Saved toggle:** Bookmark button on the quote card clearly indicates saved state (`☆ Save` / `★ Saved`) and prevents duplicates.
  - **Dedicated Favorites screen:** Accessible via a two-tab bottom bar (**Quotes** / **Favorites** with live count badge), displaying saved quotes with category badge, author, and one-tap **Remove** action.
  - **Android Back navigation:** Pressing the hardware/gesture Back button on **Favorites** returns cleanly to **Quotes** instead of exiting the app.
  - **Empty state & live sync:** Helpful empty-state message with a **Browse Quotes** button and instant synchronization across screens via `FavoritesContext`.
- **Persistent local storage:** Saves favorites locally with `@react-native-async-storage/async-storage` under a versioned schema (`@random_quote_generator/favorites_v1`, `version: 1`) with hydration guards, serialized write queuing, separate `retrySave()` recovery (avoiding data loss on write errors), non-destructive corruption handling, and dismissible partial-recovery notices.
- **Resilience & error recovery:** Root `AppErrorBoundary` catches unexpected render crashes with a calm **Try Again** recovery screen, and `safeInvokeLoader` catches synchronous loader exceptions cleanly.
- **Responsive & accessible UI:** Adaptive long-quote typography, automatic scroll-to-top reset when switching quotes, multi-line feedback wrapping, single-line tab/counter layout on narrow widths, `hitSlop` touch targets, TalkBack hidden-tab guards, and `React.memo` optimization on list cards and filter chips.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | React Native `0.88.2` + Expo SDK `58` (`~58.1.5`) |
| Language | TypeScript (`~6.0.3`, strict mode + extra safety flags) |
| Local Persistence | `@react-native-async-storage/async-storage` (`2.2.0`) |
| Clipboard | `expo-clipboard` (`~58.0.4`) |
| Native Sharing | React Native built-in `Share` API |
| Safe Area Handling | `react-native-safe-area-context` (`~5.11.1`) |
| Status Bar | `expo-status-bar` (`~58.0.6`) |
| Testing | Jest `30`, `jest-expo` `~58.0.18`, `@testing-library/react-native` `14` |
| Linting | ESLint `9` with `eslint-config-expo/flat` |
| Runtime Testing | Expo Go on physical Android device |

All runtime dependencies are Expo-compatible and validated via `expo install --check`.

---

## Getting Started

### Prerequisites

- Node.js (v20+ recommended; verified with `v24.14.0`)
- npm (verified with `11.12.0`)
- [Expo Go](https://expo.dev/go) installed on a physical Android device

### Installation

```bash
git clone https://github.com/Hariprasath2611/CodeAlpha_RandomQuoteGenerator.git
cd CodeAlpha_RandomQuoteGenerator
npm install
```

### Running on Android (Expo Go)

1. Connect your computer and Android device to the same Wi-Fi network (or use `--tunnel` if needed).
2. Start the development server:

   ```bash
   npm start
   ```

3. Open **Expo Go** on Android and scan the QR code shown in the terminal.

---

## Development Commands

| Command | Description |
| --- | --- |
| `npm start` | Start the Expo development server |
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

## Application Architecture

```text
CodeAlpha_RandomQuoteGenerator/
├── App.tsx                             # Root providers, error boundary, BackHandler, tabs
├── index.ts                            # Expo root component registration
├── app.json                            # Expo & Android app metadata
├── tsconfig.json                       # Strict TypeScript configuration
├── eslint.config.js                    # ESLint flat config using eslint-config-expo
├── jest.config.js                      # Jest configuration using jest-expo
├── jest.setup.js                       # Official AsyncStorage Jest mock registration
├── assets/                             # App icons and splash assets
├── src/
│   ├── components/
│   │   ├── AppErrorBoundary.tsx        # Root React error boundary with retry recovery
│   │   ├── BottomTabBar.tsx            # Accessible two-tab bar with live favorites badge
│   │   ├── CategoryBadge.tsx           # Shared memoized category pill badge
│   │   ├── CategoryFilterBar.tsx       # Memoized scrollable category chips with counts
│   │   ├── FavoriteQuoteCard.tsx       # Memoized saved quote card with Remove action
│   │   ├── PrimaryButton.tsx           # Accessible reusable primary CTA button
│   │   ├── QuoteActionBar.tsx          # Copy/Share buttons and wrapping feedback slot
│   │   ├── QuoteCard.tsx               # Scroll-resetting quote card with Save/Saved toggle
│   │   ├── ScreenHeader.tsx            # App title, subtitle, and non-wrapping counter pill
│   │   └── StateView.tsx               # Loading, empty, and error state view
│   ├── constants/
│   │   ├── strings.ts                  # Centralized UI copy, errors, and a11y labels
│   │   └── theme.ts                    # Design tokens (colors, spacing, radii, typography)
│   ├── data/
│   │   └── quotes.ts                   # 60 curated, typed local quotes separated from UI
│   ├── features/
│   │   ├── favorites/
│   │   │   ├── FavoritesContext.tsx    # Synchronized persisted state, write queue, retrySave
│   │   │   ├── FavoritesScreen.tsx     # Dedicated Favorites list, empty & warning UI
│   │   │   ├── favoritesLogic.ts       # Pure add/remove/toggle/dedupe helpers
│   │   │   └── favoritesStorage.ts     # Versioned AsyncStorage load/save & recovery
│   │   └── quotes/
│   │       ├── QuoteScreen.tsx         # Main screen with filter, card, save, copy & share
│   │       ├── quoteSelector.ts        # Pure category filtering, counts & random selection
│   │       └── quoteService.ts         # Data loading and typed error boundary
│   ├── hooks/
│   │   ├── useQuoteActions.ts          # Async copy/share hook with tap guards & timer
│   │   └── useQuoteGenerator.ts        # State hook with safe loader boundary & filtering
│   ├── types/
│   │   ├── favorite.ts                 # FavoriteQuote, storage driver, and error types
│   │   └── quote.ts                    # Quote, category, filter, and action result types
│   └── utils/
│       ├── errorMessage.ts             # Shared unknown-error message extractor
│       ├── quoteActions.ts             # Formatting, clipboard copy, and native share helpers
│       └── quoteValidation.ts          # Validation, normalization, and duplicate detection
└── tests/
    ├── day9Regressions.test.tsx        # Day 9 bug fixes, back-handler, and a11y regressions
    ├── day10Audit.test.tsx             # Error boundary, helper, dismissal, and layout tests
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

## Testing & Verification

The automated test suite comprises **13 test suites and 88 tests**. Run all verification checks with:

```bash
npm test
npm run typecheck
npm run lint
npm run check:expo
npm run export:android
```

### Final Physical Android QA Checklist (Expo Go)

- [ ] App launches cleanly and immediately displays a quote with a single-line counter pill.
- [ ] All category chips (`All`, `Motivation`, `Education`, `Inspiration`, `Life`) update the quote pool and prevent immediate repeats.
- [ ] Scrolling a long quote and tapping **New Quote** resets the next quote to the top line.
- [ ] **Copy Quote** pastes formatted quote + author correctly, and feedback clears on navigating to a new quote.
- [ ] **Share Quote** opens and cancels the native Android share sheet cleanly, with multi-line feedback readable on small screens.
- [ ] Saving and removing favorites syncs immediately across **Quotes** and **Favorites** tabs and persists across app force-close/reopen.
- [ ] Pressing Android Back on **Favorites** returns to **Quotes** instead of closing the app.
- [ ] With TalkBack enabled, hidden **Quotes** controls are unreachable while **Favorites** is active.
- [ ] No crashes occur during normal usage.

---

## Screenshots

No genuine device screenshots are committed in this repository yet. Add real captures from your physical Android device under `docs/screenshots/` before final showcase if desired.

---

## Known Limitations

- **Offline local dataset:** Quotes are bundled locally (60 curated entries); no remote API sync is included.
- **Favorites card actions:** Saved items on the **Favorites** screen support viewing and removing; copy/share actions remain on the main **Quotes** screen.
- **Android Share result ambiguity:** React Native's `Share.share` on Android does not always distinguish between completed sharing and dismissal across every target app; both return safely without errors.
- **Filter reset on restart:** The selected category resets to **All** on app restart (only favorites persist via AsyncStorage).
- **Physical QA pending for Day 10:** Final Day 10 changes should be confirmed on a physical Android device using the checklist above.

---

## License

See [LICENSE](./LICENSE) for license details.
