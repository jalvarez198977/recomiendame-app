import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { theme } from '../styles/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

const IMAGES = [
  require('../../assets/chapipelicula1.png'),
  require('../../assets/chapipelicula2.png'),
  require('../../assets/chapipelicula3.png'),
  require('../../assets/chapipelicula2.png'),
];

const MESSAGES = [
  '🔍 Chapi está buscando lo mejor para ti...',
  '🎬 Revisando miles de películas...',
  '⭐ Analizando tus gustos...',
  '🍿 Casi listo, preparando tu lista...',
  '🧠 Chapi piensa muy fuerte...',
  '🎭 Encontrando joyas ocultas...',
];

export default function ChapiLoader() {
  const reducedMotion = useReducedMotion();
  const [imgIndex, setImgIndex] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -10, duration: 500, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (reducedMotion) {
        setImgIndex((i) => (i + 1) % IMAGES.length);
        return;
      }
      Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
        setImgIndex((i) => (i + 1) % IMAGES.length);
        Animated.timing(fadeAnim, { toValue: 1, duration: 240, useNativeDriver: true }).start();
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [reducedMotion]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.glassHalo}>
        <Animated.View style={{ transform: [{ translateY: bounceAnim }] }}>
          <Animated.Image
            source={IMAGES[imgIndex]}
            style={[styles.image, { opacity: fadeAnim }]}
            resizeMode="contain"
          />
        </Animated.View>
      </View>
      <Text style={styles.name}>Chapi</Text>
      <Text style={styles.message}>{MESSAGES[msgIndex]}</Text>
      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <DotPulse key={i} delay={i * 200} reducedMotion={reducedMotion} />
        ))}
      </View>
    </View>
  );
}

function DotPulse({ delay, reducedMotion }: { delay: number; reducedMotion: boolean }) {
  const anim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    if (reducedMotion) {
      anim.setValue(0.8);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.35, duration: 400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reducedMotion]);

  return <Animated.View style={[styles.dot, { opacity: anim }]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
    paddingBottom: 60,
  },
  glassHalo: {
    width: 172,
    height: 172,
    borderRadius: 86,
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  image: {
    width: 140,
    height: 140,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  message: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 32,
    marginBottom: 18,
    minHeight: 40,
    lineHeight: 20,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: theme.colors.primary,
  },
});
