import React, { useState } from 'react';
import {
  View,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import { ENV } from '../config/env';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';
import { GlassCard, GlassButton, GlassInput } from '../components/glass';

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendReset = async () => {
    if (!email) {
      Toast.show({ type: 'error', text1: 'Campo requerido', text2: 'Ingresa tu correo electrónico' });
      return;
    }
    Keyboard.dismiss();
    setLoading(true);
    try {
      await axios.post(`${ENV.API_URL}/auth/request-password-reset`, { email });
      setSent(true);
      Toast.show({ type: 'success', text1: '✅ Enlace enviado', text2: 'Revisa tu correo' });
      setTimeout(() => navigation.goBack(), 2500);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'No se pudo enviar el correo',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#090A0E', '#180B10', '#090A0E']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </TouchableOpacity>

        <View style={styles.hero}>
          <View style={styles.iconCircle}>
            <LinearGradient colors={theme.gradients.primary} style={styles.iconCircleGradient}>
              <Ionicons name="lock-open-outline" size={32} color="#fff" />
            </LinearGradient>
          </View>
          <Text style={styles.heroTitle}>Recupera tu acceso</Text>
          <Text style={styles.heroSub}>
            Ingresa el correo asociado a tu cuenta y te enviaremos un enlace para restablecer la contraseña.
          </Text>
        </View>

        <GlassCard blur variant="elevated" padding={theme.spacing.lg} style={styles.card}>
          {sent ? (
            <View style={styles.sentBox}>
              <Ionicons name="checkmark-circle" size={48} color={theme.colors.success} style={styles.sentIcon} />
              <Text style={styles.sentTitle}>¡Correo enviado!</Text>
              <Text style={styles.sentSub}>
                Revisa tu bandeja de entrada y sigue las instrucciones del enlace.
              </Text>
            </View>
          ) : (
            <>
              <GlassInput
                label="Correo electrónico"
                leftIcon="mail-outline"
                value={email}
                onChangeText={setEmail}
                placeholder="tucorreo@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <View style={{ marginTop: 8 }}>
                <GlassButton
                  title="Enviar enlace"
                  onPress={handleSendReset}
                  loading={loading}
                  disabled={loading}
                  variant="primary"
                  size="large"
                  fullWidth
                />
              </View>

              <TouchableOpacity
                style={styles.backLink}
                onPress={() => navigation.goBack()}
                disabled={loading}
              >
                <Ionicons name="arrow-back" size={14} color={theme.colors.textSecondary} />
                <Text style={styles.backLinkText}>Volver al inicio de sesión</Text>
              </TouchableOpacity>
            </>
          )}
        </GlassCard>
      </ScrollView>
      <Toast />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingBottom: 60 },
  backBtn: {
    position: 'absolute',
    top: 56,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    paddingTop: 90,
    paddingBottom: 28,
    paddingHorizontal: 28,
  },
  iconCircle: {
    marginBottom: 20,
  },
  iconCircleGradient: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.glow,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSub: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    marginHorizontal: 20,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    marginTop: 20,
  },
  backLinkText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  sentBox: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  sentIcon: {
    marginBottom: 14,
  },
  sentTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.success,
    marginBottom: 8,
  },
  sentSub: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
