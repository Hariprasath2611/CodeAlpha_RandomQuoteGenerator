/**
 * Extracts a clean, non-empty error message from an unknown thrown value,
 * falling back to a friendly default message when unavailable.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    const trimmed = error.message.trim();
    if (trimmed.length > 0) {
      return trimmed;
    }
  }
  return fallback;
}
