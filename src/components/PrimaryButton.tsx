import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, LAYOUT, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

export interface PrimaryButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly accessibilityLabel: string;
  readonly accessibilityHint?: string;
  readonly disabled?: boolean;
  readonly testID?: string;
}

export function PrimaryButton({
  label,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
  testID,
}: PrimaryButtonProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      android_ripple={disabled ? undefined : { color: COLORS.accentPressed }}
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: LAYOUT.minTouchTarget,
    backgroundColor: COLORS.accent,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md + 2,
    shadowColor: '#15443E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 2,
  },
  buttonPressed: {
    backgroundColor: COLORS.accentPressed,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    backgroundColor: COLORS.surfaceMuted,
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    ...TYPOGRAPHY.button,
    color: COLORS.onAccent,
  },
  labelDisabled: {
    color: COLORS.textMuted,
  },
});
