import type { Quote } from './quote';

export type AppTab = 'quotes' | 'favorites';

export interface FavoriteQuote extends Quote {
  readonly savedAt: string;
}

export interface FavoritesStoragePayloadV1 {
  readonly version: 1;
  readonly favorites: readonly FavoriteQuote[];
}

export interface FavoritesStorageDriver {
  readonly getItem: (key: string) => Promise<string | null>;
  readonly setItem: (key: string, value: string) => Promise<void>;
}

export type FavoritesErrorCode =
  | 'CORRUPTED_DATA'
  | 'INVALID_SCHEMA'
  | 'READ_FAILED'
  | 'WRITE_FAILED';

export interface FavoritesError {
  readonly code: FavoritesErrorCode;
  readonly message: string;
}

export type FavoritesLoadResult =
  | {
      readonly ok: true;
      readonly favorites: readonly FavoriteQuote[];
      readonly droppedCount: number;
    }
  | {
      readonly ok: false;
      readonly favorites: readonly FavoriteQuote[];
      readonly error: FavoritesError;
    };

export type FavoritesSaveResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: FavoritesError };
