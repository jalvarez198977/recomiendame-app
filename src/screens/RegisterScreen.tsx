import React, { useState, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { ENV } from '../config/env';
import CustomPicker from '../components/CustomPicker';
import { theme } from '../styles/theme';
import { GlassCard, GlassButton, GlassInput, GlassModal } from '../components/glass';

interface SearchResult {
  id: number;
  title: string;
  posterUrl: string;
  releaseDate: string;
  mediaType: 'movie' | 'tv';
}
interface FavoritePick {
  tmdbId: number;
  title: string;
  mediaType: 'movie' | 'tv';
  posterUrl: string;
}

export default function RegisterScreen({ navigation }: any) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [country, setCountry] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [picksModalVisible, setPicksModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [picks, setPicks] = useState<FavoritePick[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const countryOptions = [
    { label: 'Chile', value: 'CL' },
    { label: 'Argentina', value: 'AR' },
    { label: 'Perú', value: 'PE' },
    { label: 'México', value: 'MX' },
    { label: 'Colombia', value: 'CO' },
    { label: 'España', value: 'ES' },
    { label: 'Estados Unidos', value: 'US' },
    { label: 'Brasil', value: 'BR' },
    { label: 'Uruguay', value: 'UY' },
    { label: 'Paraguay', value: 'PY' },
  ];

  const performSearch = async (query: string) => {
    setSearching(true);
    setSearchError(false);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${ENV.API_URL}/search?q=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSearchResults(res.data.results || []);
    } catch {
      setSearchError(true);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.length < 2) {
      setSearchResults([]);
      return;
    }
    debounceRef.current = setTimeout(() => performSearch(text), 500);
  };

  const togglePick = (item: SearchResult) => {
    const already = picks.some((p) => p.tmdbId === item.id);
    if (already) {
      setPicks((p) => p.filter((x) => x.tmdbId !== item.id));
      return;
    }
    if (picks.length >= 7) return;
    setPicks((p) => [
      ...p,
      { tmdbId: item.id, title: item.title, mediaType: item.mediaType, posterUrl: item.posterUrl },
    ]);
  };

  const closeModal = () => {
    setPicksModalVisible(false);
    setSearchQuery('');
    setSearchResults([]);
    setSearchError(false);
  };

  const handleRegister = async () => {
    if (!fullName || !email || !password || !confirmPassword) {
      Toast.show({ type: 'error', text1: 'Campos incompletos', text2: 'Completa todos los campos obligatorios' });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({ type: 'error', text1: 'Contraseñas distintas', text2: 'Las contraseñas no coinciden' });
      return;
    }
    if (password.length < 6) {
      Toast.show({ type: 'error', text1: 'Contraseña muy corta', text2: 'Mínimo 6 caracteres' });
      return;
    }
    if (picks.length < 3) {
      Toast.show({ type: 'error', text1: 'Faltan favoritos', text2: 'Selecciona al menos 3 películas o series' });
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(`${ENV.API_URL}/users`, {
        fullName,
        email,
        password,
        country,
        picks: picks.map(({ tmdbId, title, mediaType }) => ({ tmdbId, title, mediaType })),
      });
      const token = response.data?.token || response.data?.access_token;
      if (token) await AsyncStorage.setItem('token', token);
      Toast.show({
        type: 'info',
        text1: '¡Cuenta creada!',
        text2: 'Revisa tu correo y confirma tu cuenta.',
        visibilityTime: 5000,
      });
      navigation.replace('Login');
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error al registrar',
        text2: error.response?.data?.message || 'Ocurrió un problema',
      });
    } finally {
      setLoading(false);
    }
  };

  const canRegister = picks.length >= 3 && !loading;
  const atLimit = picks.length === 7;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
        <View style={styles.hero}>
          <View style={styles.logoWrapper}>
            <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="cover" />
          </View>
          <Text style={styles.heroTitle}>Crear cuenta</Text>
          <Text style={styles.heroSub}>Únete y descubre tu próxima película favorita</Text>
        </View>

        <GlassCard variant="elevated" style={styles.card}>
          <Text style={styles.cardTitle}>Datos Personales</Text>

          <GlassInput
            label="Nombre completo"
            leftIcon="person-outline"
            placeholder="Tu nombre completo"
            value={fullName}
            onChangeText={setFullName}
          />
          <GlassInput
            label="Correo electrónico"
            leftIcon="mail-outline"
            placeholder="tucorreo@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <GlassInput
            label="Contraseña"
            leftIcon="lock-closed-outline"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPassword((v) => !v)}
          />
          <GlassInput
            label="Confirmar contraseña"
            leftIcon="lock-closed-outline"
            placeholder="Repite tu contraseña"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPass}
            autoCapitalize="none"
            rightIcon={showConfirmPass ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowConfirmPass((v) => !v)}
            containerStyle={{ marginBottom: 0 }}
          />
        </GlassCard>

        <GlassCard variant="elevated" style={styles.card}>
          <Text style={styles.cardTitle}>
            Preferencias <Text style={styles.optionalTag}>(opcional)</Text>
          </Text>
          <CustomPicker label="País" value={country} options={countryOptions} onChange={setCountry} />
        </GlassCard>

        <GlassCard variant="elevated" style={styles.card}>
          <Text style={styles.cardTitle}>
            Tus Favoritos{' '}
            <Text style={picks.length >= 3 ? styles.countGreen : styles.countMuted}>
              {picks.length}/7
            </Text>
          </Text>
          <Text style={styles.fieldHint}>Selecciona al menos 3 películas o series</Text>

          <TouchableOpacity
            style={styles.favCard}
            onPress={() => setPicksModalVisible(true)}
            activeOpacity={0.8}
          >
            <View style={styles.favCardLeft}>
              <View style={styles.favIconWrap}>
                <Ionicons name="film" size={20} color={theme.colors.primary} />
              </View>
              <View>
                <Text style={styles.favCardTitle}>
                  {picks.length === 0
                    ? 'Elige tus favoritos'
                    : `${picks.length} seleccionado${picks.length > 1 ? 's' : ''}`}
                </Text>
                <Text style={styles.favCardSub}>
                  {picks.length < 3
                    ? `Faltan ${3 - picks.length} para continuar`
                    : picks.length < 7
                    ? 'Puedes agregar más'
                    : 'Límite alcanzado'}
                </Text>
              </View>
            </View>
            {picks.length >= 3 ? (
              <Ionicons name="checkmark-circle" size={22} color={theme.colors.success} />
            ) : (
              <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
            )}
          </TouchableOpacity>

          {picks.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.posterStrip}>
              {picks.map((pick) => (
                <TouchableOpacity
                  key={pick.tmdbId}
                  onPress={() => setPicks((p) => p.filter((x) => x.tmdbId !== pick.tmdbId))}
                  style={styles.posterThumb}
                >
                  {pick.posterUrl ? (
                    <Image source={{ uri: pick.posterUrl }} style={styles.posterThumbImg} resizeMode="cover" />
                  ) : (
                    <View style={[styles.posterThumbImg, styles.posterPlaceholder]}>
                      <Ionicons name="film-outline" size={16} color={theme.colors.textTertiary} />
                    </View>
                  )}
                  <View style={styles.posterRemoveBadge}>
                    <Ionicons name="close" size={10} color="#fff" />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </GlassCard>

        <View style={styles.actionsWrap}>
          <GlassButton
            title="Registrarme"
            icon="person-add"
            onPress={handleRegister}
            loading={loading}
            disabled={!canRegister}
            variant="primary"
            size="large"
            fullWidth
          />

          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLinkText}>¿Ya tienes cuenta? </Text>
            <Text style={[styles.loginLinkText, { color: theme.colors.text, fontWeight: '700' }]}>
              Inicia sesión
            </Text>
          </TouchableOpacity>
        </View>

        <Toast />
      </ScrollView>

      <GlassModal
        visible={picksModalVisible}
        onClose={closeModal}
        title="Tus favoritos"
        subtitle={`${picks.length}/7 · mínimo 3`}
        variant="sheet"
      >
        <GlassInput
          placeholder="Busca películas o series..."
          onChangeText={handleSearchChange}
          value={searchQuery}
          leftIcon="search-outline"
          showClear
        />

        {searching && (
          <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginVertical: 10 }} />
        )}

        {atLimit && (
          <View style={styles.limitBanner}>
            <Ionicons name="information-circle-outline" size={14} color={theme.colors.warning} />
            <Text style={styles.limitBannerText}>Máximo 7 selecciones alcanzado</Text>
          </View>
        )}

        {searchError && (
          <View style={styles.errorRow}>
            <Text style={styles.errorText}>Error al buscar.</Text>
            <TouchableOpacity onPress={() => performSearch(searchQuery)}>
              <Text style={styles.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        )}

        {!searching && !searchError && searchQuery.length >= 2 && searchResults.length === 0 && (
          <Text style={styles.emptyText}>Sin resultados para "{searchQuery}"</Text>
        )}
        {!searching && searchQuery.length < 2 && (
          <Text style={styles.emptyText}>Escribe al menos 2 caracteres para buscar</Text>
        )}

        <ScrollView
          style={styles.resultsList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {searchResults.map((item) => {
            const isSelected = picks.some((p) => p.tmdbId === item.id);
            const isDisabled = atLimit && !isSelected;
            const year = item.releaseDate ? new Date(item.releaseDate).getFullYear() : null;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.resultRow, isSelected && styles.resultRowSelected, isDisabled && { opacity: 0.35 }]}
                onPress={() => togglePick(item)}
                disabled={isDisabled}
                activeOpacity={0.75}
              >
                <View style={styles.resultPosterWrap}>
                  {item.posterUrl ? (
                    <Image source={{ uri: item.posterUrl }} style={styles.resultPoster} resizeMode="cover" />
                  ) : (
                    <View style={[styles.resultPoster, styles.posterPlaceholder]}>
                      <Ionicons name="film-outline" size={20} color={theme.colors.textTertiary} />
                    </View>
                  )}
                  {isSelected && (
                    <View style={styles.resultOverlay}>
                      <Ionicons name="checkmark-circle" size={26} color={theme.colors.primary} />
                    </View>
                  )}
                </View>
                <View style={styles.resultMeta}>
                  <Text style={styles.resultTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <View style={styles.resultTags}>
                    {year ? <Text style={styles.resultYear}>{year}</Text> : null}
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>
                        {item.mediaType === 'movie' ? 'PELÍCULA' : 'SERIE'}
                      </Text>
                    </View>
                  </View>
                </View>
                {isSelected && (
                  <Ionicons name="checkmark" size={18} color={theme.colors.primary} style={{ marginRight: 12 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={{ marginTop: 12 }}>
          <GlassButton
            title={
              picks.length < 3
                ? `Selecciona ${3 - picks.length} más`
                : `Listo · ${picks.length} elegidos`
            }
            onPress={closeModal}
            disabled={picks.length < 3}
            variant="primary"
            fullWidth
          />
        </View>
      </GlassModal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flexGrow: 1, paddingBottom: 60 },
  hero: { alignItems: 'center', paddingTop: 58, paddingBottom: 24, paddingHorizontal: 24 },
  logoWrapper: {
    width: 80,
    height: 80,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.borderStrong,
  },
  logo: { width: 80, height: 80 },
  heroTitle: { fontSize: 26, fontWeight: '700', color: theme.colors.text, letterSpacing: -0.5, marginBottom: 6 },
  heroSub: { fontSize: theme.fontSize.sm, color: theme.colors.textSecondary, textAlign: 'center' },
  card: { marginHorizontal: 20, marginTop: 14 },
  cardTitle: { fontSize: theme.fontSize.md, fontWeight: '700', color: theme.colors.text, marginBottom: 14 },
  optionalTag: { fontSize: 12, fontWeight: '400', color: theme.colors.textSecondary },
  countGreen: { color: theme.colors.success, fontSize: 14 },
  countMuted: { color: theme.colors.textSecondary, fontSize: 14 },
  fieldHint: { fontSize: 12, color: theme.colors.textSecondary, marginBottom: 12 },
  favCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.glass.surfaceSubtle,
    borderRadius: theme.borderRadius.md,
    padding: 14,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
  },
  favCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  favIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favCardTitle: { color: theme.colors.text, fontSize: 15, fontWeight: '600' },
  favCardSub: { color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 },
  posterStrip: { marginTop: 14 },
  posterThumb: { marginRight: 8, position: 'relative' },
  posterThumbImg: { width: 52, height: 78, borderRadius: 8 },
  posterPlaceholder: { backgroundColor: theme.glass.surfaceSubtle, justifyContent: 'center', alignItems: 'center' },
  posterRemoveBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionsWrap: { marginHorizontal: 20, marginTop: 20 },
  loginLink: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  loginLinkText: { color: theme.colors.textSecondary, fontSize: 14 },
  limitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.accentGoldMuted,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  limitBannerText: { color: theme.colors.warning, fontSize: 12 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', marginVertical: 8 },
  errorText: { color: theme.colors.error, fontSize: 13 },
  retryText: { color: theme.colors.primary, fontSize: 13, fontWeight: '600' },
  emptyText: { color: theme.colors.textSecondary, fontSize: 13, textAlign: 'center', marginVertical: 14 },
  resultsList: { maxHeight: 320 },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.glass.surfaceSubtle,
    borderRadius: theme.borderRadius.md,
    marginBottom: 8,
    overflow: 'hidden',
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
  },
  resultRowSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryMuted,
  },
  resultPosterWrap: { position: 'relative' },
  resultPoster: { width: 54, height: 80 },
  resultOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultMeta: { flex: 1, paddingHorizontal: 12, paddingVertical: 10 },
  resultTitle: { color: theme.colors.text, fontSize: 14, fontWeight: '600', marginBottom: 6 },
  resultTags: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultYear: { color: theme.colors.textSecondary, fontSize: 12 },
  typeBadge: {
    backgroundColor: theme.glass.surfaceSubtle,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
  },
  typeBadgeText: { color: theme.colors.textSecondary, fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
});
