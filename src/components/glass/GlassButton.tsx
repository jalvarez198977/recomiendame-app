import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';

export interface GlassButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  size = 'medium',
  fullWidth = false,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const iconSize = size === 'small' ? 16 : size === 'large' ? 20 : 18;
  const isGhostOrOutline = variant === 'outline' || variant === 'ghost';
  const fgColor = isGhostOrOutline ? theme.colors.text : '#FFFFFF';

  const sizeStyle = styles[size];
  const labelStyle = [
    styles.text,
    styles[`${size}Text` as keyof typeof styles] as TextStyle,
    variant === 'outline' && { color: theme.colors.text },
    variant === 'ghost' && { color: theme.colors.textSecondary },
    textStyle,
  ];

  const innerContent = loading ? (
    <ActivityIndicator size="small" color={fgColor} />
  ) : (
    <>
      {icon ? (
        <Ionicons
          name={icon}
          size={iconSize}
          color={variant === 'ghost' ? theme.colors.textSecondary : fgColor}
          style={styles.icon}
        />
      ) : null}
      <Text style={labelStyle} numberOfLines={1}>
        {title}
      </Text>
    </>
  );

  if (variant === 'primary' || variant === 'danger') {
    const colors: [string, string] =
      variant === 'danger' ? ['#DC2626', '#991B1B'] : theme.gradients.primary;

    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.82}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        style={[
          styles.primaryWrapper,
          fullWidth && styles.fullWidth,
          disabled && styles.disabled,
          style,
        ]}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.innerRow, sizeStyle]}
        >
          {innerContent}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.78}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      style={[
        styles.innerRow,
        styles.buttonBase,
        sizeStyle,
        variant === 'secondary' && styles.secondary,
        variant === 'outline' && styles.outline,
        variant === 'ghost' && styles.ghost,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
    >
      {innerContent}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  primaryWrapper: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    ...theme.shadows.glow,
  },
  buttonBase: {
    borderRadius: theme.borderRadius.md,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    backgroundColor: theme.glass.surfaceElevated,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.borderStrong,
  },
  outline: {
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: 1,
    borderColor: theme.glass.borderStrong,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  small: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  medium: {
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  large: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  smallText: {
    fontSize: 13,
  },
  mediumText: {
    fontSize: 15,
  },
  largeText: {
    fontSize: 16,
  },
  icon: {
    marginRight: 8,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.45,
  },
});
