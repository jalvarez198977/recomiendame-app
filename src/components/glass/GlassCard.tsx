import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { theme } from '../../styles/theme';

export interface GlassCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** Activa BlurView real (usar solo en cards destacadas o modales, evitar en listas largas para mantener 60fps). */
  blur?: boolean;
  intensity?: number;
  variant?: 'default' | 'elevated' | 'subtle';
  padding?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  onPress,
  style,
  contentStyle,
  blur = false,
  intensity = theme.glass.blurSubtle,
  variant = 'default',
  padding = theme.spacing.md,
  disabled = false,
  accessibilityLabel,
}) => {
  const surfaceBg =
    variant === 'elevated'
      ? theme.glass.surfaceElevated
      : variant === 'subtle'
      ? theme.glass.surfaceSubtle
      : theme.glass.surface;

  const useRealBlur = blur && Platform.OS !== 'android';

  const cardBody = (
    <View
      style={[
        styles.card,
        { backgroundColor: useRealBlur ? 'transparent' : surfaceBg, padding },
        variant === 'elevated' && theme.shadows.md,
        style,
      ]}
    >
      {useRealBlur && (
        <BlurView
          intensity={intensity}
          tint="dark"
          style={[StyleSheet.absoluteFill, { backgroundColor: surfaceBg }]}
        />
      )}
      <View style={[styles.innerContent, contentStyle]}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.82}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {cardBody}
      </TouchableOpacity>
    );
  }

  return cardBody;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.borderRadius.lg,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  innerContent: {
    position: 'relative',
    zIndex: 1,
  },
});
