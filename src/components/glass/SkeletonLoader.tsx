import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { theme } from '../../styles/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface SkeletonBoxProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width = '100%',
  height = 16,
  borderRadius = theme.borderRadius.sm,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion, opacity]);

  return (
    <Animated.View
      style={[
        styles.box,
        { width, height, borderRadius, opacity: reducedMotion ? 0.55 : opacity },
        style,
      ]}
    />
  );
};

export const SkeletonMovieCard: React.FC = () => (
  <View style={styles.movieCard}>
    <SkeletonBox width={88} height={128} borderRadius={theme.borderRadius.sm} />
    <View style={styles.movieInfo}>
      <SkeletonBox width="78%" height={18} />
      <SkeletonBox width="40%" height={14} style={{ marginTop: 8 }} />
      <SkeletonBox width="95%" height={12} style={{ marginTop: 14 }} />
      <SkeletonBox width="85%" height={12} style={{ marginTop: 6 }} />
    </View>
  </View>
);

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <View style={styles.list}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonMovieCard key={i} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  box: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  list: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    gap: theme.spacing.md,
  },
  movieCard: {
    flexDirection: 'row',
    backgroundColor: theme.glass.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    padding: 12,
    gap: 14,
  },
  movieInfo: {
    flex: 1,
    justifyContent: 'center',
  },
});
