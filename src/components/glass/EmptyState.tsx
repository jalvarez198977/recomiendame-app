import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';

export interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'empty' | 'error';
  style?: StyleProp<ViewStyle>;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'film-outline',
  title,
  description,
  actionLabel,
  onAction,
  variant = 'empty',
  style,
}) => {
  const isError = variant === 'error';
  const iconColor = isError ? theme.colors.error : theme.colors.textSecondary;

  return (
    <GlassCard style={[styles.container, style]} padding={theme.spacing.xl}>
      <View style={[styles.iconCircle, isError && styles.errorCircle]}>
        <Ionicons
          name={isError ? 'alert-circle-outline' : icon}
          size={32}
          color={iconColor}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <GlassButton
          title={actionLabel}
          onPress={onAction}
          variant={isError ? 'secondary' : 'primary'}
          size="small"
          style={styles.button}
        />
      ) : null}
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.lg,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  errorCircle: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.28)',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  button: {
    marginTop: theme.spacing.lg,
  },
});
