import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../constants/strings';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import type { QuoteActionFeedback } from '../types/quote';

export interface QuoteActionBarProps {
  readonly onCopy: () => void;
  readonly onShare: () => void;
  readonly disabled?: boolean;
  readonly isCopying?: boolean;
  readonly isSharing?: boolean;
  readonly didCopy?: boolean;
  readonly feedback?: QuoteActionFeedback | null;
}

export function QuoteActionBar({
  onCopy,
  onShare,
  disabled = false,
  isCopying = false,
  isSharing = false,
  didCopy = false,
  feedback = null,
}: QuoteActionBarProps): React.JSX.Element {
  const copyDisabled = disabled || isCopying;
  const shareDisabled = disabled || isSharing;

  const copyLabel = isCopying
    ? APP_STRINGS.copyingQuoteButton
    : didCopy
      ? APP_STRINGS.copiedQuoteButton
      : APP_STRINGS.copyQuoteButton;

  const shareLabel = isSharing
    ? APP_STRINGS.sharingQuoteButton
    : APP_STRINGS.shareQuoteButton;

  const isSuccessFeedback = feedback?.kind === 'success';
  const isErrorFeedback = feedback?.kind === 'error';

  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <Pressable
          onPress={onCopy}
          disabled={copyDisabled}
          testID="copy-quote-button"
          accessibilityRole="button"
          accessibilityLabel={APP_STRINGS.a11y.copyQuoteLabel}
          accessibilityHint={APP_STRINGS.a11y.copyQuoteHint}
          accessibilityState={{ disabled: copyDisabled, busy: isCopying }}
          android_ripple={
            copyDisabled ? undefined : { color: COLORS.surfacePressed }
          }
          style={({ pressed }) => [
            styles.secondaryButton,
            didCopy && styles.secondaryButtonSuccess,
            pressed && !copyDisabled && styles.secondaryButtonPressed,
            copyDisabled && styles.secondaryButtonDisabled,
          ]}
        >
          <Text
            style={[
              styles.secondaryLabel,
              didCopy && styles.secondaryLabelSuccess,
              copyDisabled && styles.secondaryLabelDisabled,
            ]}
            numberOfLines={1}
          >
            {copyLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={onShare}
          disabled={shareDisabled}
          testID="share-quote-button"
          accessibilityRole="button"
          accessibilityLabel={APP_STRINGS.a11y.shareQuoteLabel}
          accessibilityHint={APP_STRINGS.a11y.shareQuoteHint}
          accessibilityState={{ disabled: shareDisabled, busy: isSharing }}
          android_ripple={
            shareDisabled ? undefined : { color: COLORS.surfacePressed }
          }
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && !shareDisabled && styles.secondaryButtonPressed,
            shareDisabled && styles.secondaryButtonDisabled,
          ]}
        >
          <Text
            style={[
              styles.secondaryLabel,
              shareDisabled && styles.secondaryLabelDisabled,
            ]}
            numberOfLines={1}
          >
            {shareLabel}
          </Text>
        </Pressable>
      </View>

      <View style={styles.feedbackSlot}>
        {feedback ? (
          <View
            style={[
              styles.feedbackPill,
              isSuccessFeedback && styles.feedbackPillSuccess,
              isErrorFeedback && styles.feedbackPillError,
            ]}
            accessibilityRole={isErrorFeedback ? 'alert' : 'summary'}
            accessibilityLiveRegion="polite"
            testID="action-feedback"
          >
            <Text
              style={[
                styles.feedbackText,
                isSuccessFeedback && styles.feedbackTextSuccess,
                isErrorFeedback && styles.feedbackTextError,
              ]}
              numberOfLines={1}
            >
              {feedback.message}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
  secondaryButtonSuccess: {
    backgroundColor: COLORS.successTint,
    borderColor: COLORS.success,
  },
  secondaryButtonPressed: {
    backgroundColor: COLORS.surfacePressed,
    transform: [{ scale: 0.99 }],
  },
  secondaryButtonDisabled: {
    backgroundColor: COLORS.surfaceMuted,
    opacity: 0.7,
  },
  secondaryLabel: {
    ...TYPOGRAPHY.author,
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.textPrimary,
  },
  secondaryLabelSuccess: {
    color: COLORS.success,
  },
  secondaryLabelDisabled: {
    color: COLORS.textMuted,
  },
  feedbackSlot: {
    minHeight: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackPill: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  feedbackPillSuccess: {
    backgroundColor: COLORS.successTint,
  },
  feedbackPillError: {
    backgroundColor: COLORS.errorTint,
  },
  feedbackText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  feedbackTextSuccess: {
    color: COLORS.success,
  },
  feedbackTextError: {
    color: COLORS.error,
  },
});
