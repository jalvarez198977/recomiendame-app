import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { GlassCard } from './glass';
import { theme } from '../styles/theme';

interface ModernCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const ModernCard: React.FC<ModernCardProps> = ({ children, onPress, style }) => {
  return (
    <GlassCard
      onPress={onPress}
      padding={theme.spacing.lg}
      variant="elevated"
      style={style}
    >
      {children}
    </GlassCard>
  );
};
