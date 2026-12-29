import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../styles/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface GlassTabItemConfig {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  activeColor?: string;
}

export interface GlassTabBarProps {
  items: GlassTabItemConfig[];
  activeKey: string;
  onSelect: (key: string) => void;
}

const TabItem: React.FC<{
  item: GlassTabItemConfig;
  active: boolean;
  onPress: () => void;
  reducedMotion: boolean;
}> = ({ item, active, onPress, reducedMotion }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const activeColor = item.activeColor || theme.colors.primary;

  const handlePress = () => {
    if (!reducedMotion) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.88,
          duration: 75,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 320,
          friction: 14,
        }),
      ]).start();
    }
    onPress();
  };

  return (
    <TouchableOpacity
      style={styles.tabItem}
      onPress={handlePress}
      activeOpacity={0.8}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={item.label}
    >
      <Animated.View
        style={[
          styles.tabInner,
          !reducedMotion && { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View
          style={[
            styles.iconPill,
            active && {
              backgroundColor: 'rgba(229, 9, 20, 0.14)',
              borderColor: 'rgba(229, 9, 20, 0.28)',
            },
          ]}
        >
          <Ionicons
            name={active ? item.iconActive : item.icon}
            size={20}
            color={active ? activeColor : theme.colors.textSecondary}
          />
        </View>
        <Text
          style={[
            styles.label,
            active && { color: theme.colors.text, fontWeight: '700' },
          ]}
          numberOfLines={1}
        >
          {item.label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

export const GlassTabBar: React.FC<GlassTabBarProps> = ({
  items,
  activeKey,
  onSelect,
}) => {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  return (
    <View
      style={[
        styles.outerWrapper,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.barContainer}>
        {Platform.OS !== 'android' && (
          <BlurView
            intensity={theme.glass.blurMedium}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
        )}
        <View style={styles.barRow}>
          {items.map((item) => (
            <TabItem
              key={item.key}
              item={item}
              active={activeKey === item.key}
              onPress={() => onSelect(item.key)}
              reducedMotion={reducedMotion}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: 6,
    backgroundColor: 'transparent',
  },
  barContainer: {
    borderRadius: theme.borderRadius.xxl,
    backgroundColor: theme.glass.surfaceTabBar,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.borderStrong,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPill: {
    width: 40,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
    color: theme.colors.textSecondary,
    marginTop: 2,
    letterSpacing: 0.1,
  },
});
