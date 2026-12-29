import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { GlassButton } from './glass';

interface ModernButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
}

export const ModernButton: React.FC<ModernButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  size = 'medium',
  fullWidth = false,
}) => {
  return (
    <GlassButton
      title={title}
      onPress={onPress}
      variant={variant}
      icon={icon}
      loading={loading}
      disabled={disabled}
      size={size}
      fullWidth={fullWidth}
    />
  );
};
