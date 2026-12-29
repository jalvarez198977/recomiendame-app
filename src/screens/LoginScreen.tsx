import React, { useState } from 'react';
import {
  View,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { ENV } from '../config/env';
import { theme } from '../styles/theme';
import { GlassCard, GlassButton, GlassInput } from '../components/glass';

export default function LoginScreen({ navigation, onContinueAsGuest }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    Keyboard.dismiss();
    setLoading(true);

    try {
      const response = await axios.post(`${ENV.API_URL}/auth/login`, { email, password });
      const token = response.data.access_token;

      await AsyncStorage.setItem('token', token);
      const meRes = await axios.get(`${ENV.API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await AsyncStorage.setItem('userId', meRes.data.id);

      navigation.replace('MainTabs');
    } catch (error: any) {
      console.error(error);
      const serverMessage = error.response?.data?.message;
      Toast.show({
        type: 'error',
        text1: 'Error de Autenticación',
        text2: serverMessage || 'Ocurrió un problema, intenta de nuevo',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#090A0E', '#180B10', '#090A0E']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoWrapper}>
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>Bienvenido de nuevo</Text>
          <Text style={styles.subtitle}>
            Accede y sincroniza tus recomendaciones en todos tus dispositivos.
          </Text>
        </View>

        <GlassCard blur variant="elevated" padding={theme.spacing.lg} style={styles.card}>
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

          <GlassInput
            label="Contraseña"
            leftIcon="lock-closed-outline"
            rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPassword(!showPassword)}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />

          <View style={styles.ctaWrap}>
            <GlassButton
              title="Ingresar"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              variant="primary"
              size="large"
              fullWidth
            />
          </View>

          <TouchableOpacity
            style={styles.forgotPassword}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.register}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerText}>
              ¿Aún no tienes cuenta?{' '}
              <Text style={styles.registerHighlight}>Regístrate</Text>
            </Text>
          </TouchableOpacity>

          {onContinueAsGuest && (
            <TouchableOpacity style={styles.guestButton} onPress={onContinueAsGuest}>
              <Text style={styles.guestText}>Continuar sin cuenta</Text>
            </TouchableOpacity>
          )}
        </GlassCard>
      </ScrollView>
      <Toast />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  logoWrapper: {
    width: 84,
    height: 84,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.borderStrong,
    backgroundColor: theme.glass.surfaceSubtle,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 22,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: theme.spacing.md,
  },
  card: {
    borderRadius: theme.borderRadius.xl,
  },
  ctaWrap: {
    marginTop: 6,
  },
  forgotPassword: {
    marginTop: theme.spacing.lg,
    alignItems: 'center',
  },
  forgotPasswordText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  register: {
    marginTop: theme.spacing.md,
    alignItems: 'center',
  },
  registerText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  registerHighlight: {
    color: theme.colors.text,
    fontWeight: '700',
  },
  guestButton: {
    marginTop: theme.spacing.lg,
    alignItems: 'center',
    paddingTop: theme.spacing.md,
    borderTopWidth: theme.glass.hairline,
    borderTopColor: theme.glass.border,
  },
  guestText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
});
