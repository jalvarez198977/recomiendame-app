import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../styles/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ChapiTipProps {
  message: string;
  image?: ImageSourcePropType;
  onPress?: () => void;
}

export default function ChapiTip({ message, image, onPress }: ChapiTipProps) {
  const reducedMotion = useReducedMotion();
  const floatAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const scaleAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0.96)).current;

  useEffect(() => {
    if (reducedMotion) {
      fadeAnim.setValue(1);
      scaleAnim.setValue(1);
      floatAnim.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 220,
        friction: 14,
        useNativeDriver: true,
      }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -6, duration: 1800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion]);

  const src = image ?? require('../../assets/chapipelicula1.png');

  const content = (
    <Animated.View
      style={[
        styles.wrapper,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <LinearGradient
        colors={theme.gradients.chapiCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.avatarContainer}>
          <Animated.Image
            source={src}
            style={[styles.avatar, { transform: [{ translateY: floatAnim }] }]}
            resizeMode="cover"
          />
        </View>
        <View style={styles.bubble}>
          <View style={styles.chapiNameRow}>
            <View style={styles.dot} />
            <Text style={styles.chapiName}>CHAPI • AI CURATOR</Text>
          </View>
          <Text style={styles.message}>{message}</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.borderRadius.xl,
    padding: 14,
    borderWidth: theme.glass.hairline,
    borderColor: 'rgba(56, 189, 248, 0.24)',
    gap: 14,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(56, 189, 248, 0.10)',
    borderWidth: theme.glass.hairline,
    borderColor: 'rgba(56, 189, 248, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  bubble: {
    flex: 1,
  },
  chapiNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.accentCyan,
  },
  chapiName: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.accentCyan,
    letterSpacing: 1,
  },
  message: {
    fontSize: 13,
    color: theme.colors.text,
    lineHeight: 19,
  },
});
