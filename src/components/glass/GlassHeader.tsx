import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';

export interface GlassHeaderAction {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  badgeCount?: number;
  color?: string;
}

export interface GlassHeaderProps {
  title: string;
  subtitle?: string;
  leftAction?: {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    accessibilityLabel: string;
  };
  /** Máximo 2-3 acciones contextuales para mantener la limpieza estilo Instagram */
  actions?: GlassHeaderAction[];
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export const GlassHeader: React.FC<GlassHeaderProps> = ({
  title,
  subtitle,
  leftAction,
  actions = [],
  style,
  children,
}) => {
  const visibleActions = actions.slice(0, 3);

  return (
    <View style={[styles.container, style]}>
      {Platform.OS !== 'android' && (
        <BlurView
          intensity={theme.glass.blurMedium}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={styles.row}>
        <View style={styles.leftGroup}>
          {leftAction && (
            <TouchableOpacity
              onPress={leftAction.onPress}
              style={styles.iconButton}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={leftAction.accessibilityLabel}
            >
              <Ionicons name={leftAction.icon} size={20} color={theme.colors.text} />
            </TouchableOpacity>
          )}
          <View style={styles.titleWrapper}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {visibleActions.length > 0 && (
          <View style={styles.actionsGroup}>
            {visibleActions.map((act, idx) => (
              <TouchableOpacity
                key={`${act.icon}-${idx}`}
                onPress={act.onPress}
                style={styles.iconButton}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={act.accessibilityLabel}
              >
                <Ionicons
                  name={act.icon}
                  size={20}
                  color={act.color || theme.colors.text}
                />
                {typeof act.badgeCount === 'number' && act.badgeCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {act.badgeCount > 9 ? '9+' : act.badgeCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.glass.surfaceHeader,
    borderBottomWidth: theme.glass.hairline,
    borderBottomColor: theme.glass.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 12,
    overflow: 'hidden',
    zIndex: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  titleWrapper: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textSecondary,
    marginTop: 1,
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
