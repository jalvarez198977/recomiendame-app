import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../styles/theme';

export interface GlassModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  variant?: 'sheet' | 'center';
  contentStyle?: StyleProp<ViewStyle>;
  showCloseButton?: boolean;
}

export const GlassModal: React.FC<GlassModalProps> = ({
  visible,
  onClose,
  title,
  subtitle,
  children,
  variant = 'sheet',
  contentStyle,
  showCloseButton = true,
}) => {
  const insets = useSafeAreaInsets();
  const isSheet = variant === 'sheet';

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isSheet ? 'slide' : 'fade'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.backdrop,
          isSheet ? styles.backdropSheet : styles.backdropCenter,
        ]}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={StyleSheet.absoluteFill}>
            {Platform.OS !== 'android' ? (
              <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
            ) : null}
            <View style={[StyleSheet.absoluteFill, styles.scrim]} />
          </View>
        </TouchableWithoutFeedback>

        <View
          style={[
            styles.surface,
            isSheet ? styles.sheetSurface : styles.centerSurface,
            isSheet && { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
            contentStyle,
          ]}
        >
          {Platform.OS !== 'android' && (
            <BlurView
              intensity={theme.glass.blurStrong}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          )}

          {isSheet && <View style={styles.handleBar} />}

          {(title || showCloseButton) && (
            <View style={styles.header}>
              <View style={styles.titleBlock}>
                {title ? <Text style={styles.title}>{title}</Text> : null}
                {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
              </View>
              {showCloseButton && (
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeButton}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel="Cerrar"
                >
                  <Ionicons name="close" size={20} color={theme.colors.text} />
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={styles.body}>{children}</View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  backdropSheet: {
    justifyContent: 'flex-end',
  },
  backdropCenter: {
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  scrim: {
    backgroundColor: theme.glass.scrim,
  },
  surface: {
    backgroundColor: Platform.OS === 'ios' ? 'rgba(22, 24, 32, 0.86)' : '#151720',
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.borderStrong,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  sheetSurface: {
    borderTopLeftRadius: theme.borderRadius.xxl,
    borderTopRightRadius: theme.borderRadius.xxl,
    borderBottomWidth: 0,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: 10,
    maxHeight: '90%',
  },
  centerSurface: {
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    maxHeight: '85%',
  },
  handleBar: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    position: 'relative',
    zIndex: 1,
  },
});
