# Random Quote Generator (`CodeAlpha_RandomQuoteGenerator`)

**CodeAlpha App Development Internship — Project 2 (Day 6/22: Foundation and Core Quote Experience)**

A clean, accessible React Native mobile application built with Expo and strict TypeScript that presents curated inspirational, motivational, educational, and life-related quotes without immediate repeats.

---

## Features

- **Instant quote on launch:** Displays a randomly selected quote immediately when the app opens.
- **60 curated local quotes:** Balanced across four categories — *Motivation* (15), *Education* (15), *Inspiration* (15), and *Life* (15) — with unique IDs and verified non-duplicate texts.
- **Non-repeating random selection:** Pressing **New Quote** selects another random quote while guaranteeing the immediately previous quote is not repeated when two or more quotes are available.
- **Responsive quote presentation:** Supports short, medium, and long quotes with adaptive typography and scrollable overflow inside the quote card so controls stay accessible on compact Android screens.
- **Graceful state handling:** Dedicated UI states for loading, empty collections, and errors with retry recovery.
- **Accessibility ready:** Meaningful accessibility labels, hints, roles, live region announcements, minimum touch target sizing (52dp), and high-contrast colors.
- **Decoupled, testable architecture:** Business logic, validation, state management, and quote data are strictly separated from UI components.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | React Native `0.88.2` + Expo SDK `58` (`~58.1.4`) |
| Language | TypeScript (`~6.0.3`, strict mode + extra safety flags) |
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
| `npm test` | Run the Jest unit and component test suites |
| `npm run test:watch` | Run Jest in interactive watch mode |
| `npm run check:expo` | Validate dependency compatibility with the installed Expo SDK |
| `npm run export:android` | Export an Android production Hermes bundle into `dist/` |

---

## Testing & Verification

The test suite (`tests/`) covers:

1. **Quote dataset integrity (`tests/quoteData.test.ts`):** At least 50 entries, schema validity, trimmed fields, unique IDs, unique normalized texts, category coverage, and short/long quote coverage.
2. **Validation utilities (`tests/quoteValidation.test.ts`):** Text normalization, type guards, duplicate ID/text detection, malformed entry filtering, and validation reports.
3. **Selection logic (`tests/quoteSelector.test.ts`):** RNG clamping edge cases, empty and single-quote behavior, two-quote alternation, deterministic RNG injection, and 500 consecutive non-repeat trials.
4. **Service & hook logic (`tests/useQuoteGenerator.test.ts`):** Immediate initial quote loading, non-repeating `showNextQuote`, single-quote guard, empty state, and error recovery via `retry`.
5. **UI components & screen (`tests/quoteComponents.test.tsx`):** `QuoteCard` rendering and long-quote typography, `PrimaryButton` accessibility and interaction, `StateView` variants, and `QuoteScreen` integration flows.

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
│   │   ├── PrimaryButton.tsx       # Accessible reusable button with pressed/disabled states
│   │   ├── QuoteCard.tsx           # Scroll-safe quote card with adaptive long-quote typography
│   │   ├── ScreenHeader.tsx        # App title, subtitle, and viewed/total counter pill
│   │   └── StateView.tsx           # Loading, empty, and error state view with retry action
│   ├── constants/
│   │   ├── strings.ts              # Centralized UI copy and accessibility labels
│   │   └── theme.ts                # Design tokens (colors, spacing, radii, typography)
│   ├── data/
│   │   └── quotes.ts               # 60 curated, typed local quotes separated from UI
│   ├── features/
│   │   └── quotes/
│   │       ├── QuoteScreen.tsx     # Main screen composing header, content state, and CTA
│   │       ├── quoteSelector.ts    # Pure, RNG-injectable selection logic (no repeat)
│   │       └── quoteService.ts     # Data loading and typed error boundary
│   ├── hooks/
│   │   └── useQuoteGenerator.ts    # State management hook for loading/ready/empty/error
│   ├── types/
│   │   └── quote.ts                # Shared strict TypeScript types and category union
│   └── utils/
│       └── quoteValidation.ts      # Validation, normalization, and duplicate detection
└── tests/
    ├── quoteComponents.test.tsx    # Component and QuoteScreen integration tests
    ├── quoteData.test.ts           # Curated dataset validation tests
    ├── quoteSelector.test.ts       # Pure random selector unit tests
    ├── quoteValidation.test.ts     # Validation utility unit tests
    └── useQuoteGenerator.test.ts   # Service and custom hook tests
```

### Key Architectural Decisions

- **Pure selection logic:** `selectRandomQuote` accepts an injectable `random` function, making non-repeat rules and boundary conditions 100% deterministic in tests.
- **No business logic in components:** Components only receive data and callbacks; loading, validation, and selection happen in `src/features/quotes/`, `src/utils/`, and `src/hooks/`.
- **Minimal dependencies:** Only Expo core packages and `react-native-safe-area-context` are used at runtime, keeping the bundle fast and Expo Go compatibility reliable.
- **Project isolation:** Built completely independently from `CodeAlpha_FlashcardQuizApp`.

---

## Current Implementation Status (Day 6/22)

- [x] Independent Expo React Native + strict TypeScript project foundation
- [x] ESLint and Jest + React Native Testing Library configuration
- [x] Strongly typed `Quote` model and 60 curated unique local quotes
- [x] Pure non-repeating random quote selection logic and validation utilities
- [x] Accessible, responsive UI with loading, empty, and error/retry states
- [x] Automated unit, hook, component, and integration tests (35 passing tests)
- [x] Expo SDK 58 dependency check and Android Hermes bundle export verified
- [ ] Physical Android device verification via Expo Go (manual check pending)
- [ ] Upcoming days: category filtering, copy/share quote actions, favorites persistence, and visual refinements

---

## License

See [LICENSE](./LICENSE) for license details.
