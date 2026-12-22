import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../constants/strings';
import { COLORS, LAYOUT, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { PrimaryButton } from './PrimaryButton';

export type StateViewVariant = 'loading' | 'empty' | 'error';

export interface StateViewProps {
  readonly variant: StateViewVariant;
  readonly title?: string;
  readonly message?: string;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
}

export function StateView({
  variant,
  title,
  message,
  retryLabel = APP_STRINGS.retryButton,
  onRetry,
}: StateViewProps): React.JSX.Element {
  const isLoading = variant === 'loading';
  const isError = variant === 'error';

  const resolvedTitle =
    title ??
    (isLoading
      ? APP_STRINGS.loadingTitle
      : isError
        ? APP_STRINGS.errorTitle
        : APP_STRINGS.emptyTitle);

  const resolvedMessage =
    message ??
    (isLoading
      ? APP_STRINGS.loadingMessage
      : isError
        ? APP_STRINGS.errorFallbackMessage
        : APP_STRINGS.emptyMessage);

  return (
    <View
      style={[styles.card, isError && styles.errorCard]}
      testID={`state-view-${variant}`}
      accessibilityRole={isError ? 'alert' : 'summary'}
      accessibilityLiveRegion="polite"
    >
      {isLoading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.accent}
          style={styles.indicator}
          testID="loading-indicator"
        />
      ) : null}

      <Text style={[styles.title, isError && styles.errorTitle]}>{resolvedTitle}</Text>
      <Text style={styles.message}>{resolvedMessage}</Text>

      {!isLoading && onRetry ? (
        <View style={styles.actionWrapper}>
          <PrimaryButton
            label={retryLabel}
            onPress={onRetry}
            accessibilityLabel={
              retryLabel === APP_STRINGS.retryButton
                ? APP_STRINGS.a11y.retryLabel
                : retryLabel
            }
            accessibilityHint={
              retryLabel === APP_STRINGS.retryButton
                ? APP_STRINGS.a11y.retryHint
                : undefined
            }
            testID="retry-button"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: LAYOUT.cardMinHeight,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  errorCard: {
    backgroundColor: COLORS.errorTint,
    borderColor: COLORS.error,
  },
  indicator: {
    marginBottom: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.title,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  errorTitle: {
    color: COLORS.error,
  },
  message: {
    ...TYPOGRAPHY.author,
    fontWeight: '400',
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
  },
  actionWrapper: {
    alignSelf: 'center',
    width: '100%',
    marginTop: SPACING.md,
    maxWidth: 240,
  },
});
