import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import CustomPicker from '../components/CustomPicker';
import { ENV } from '../config/env';
import { theme } from '../styles/theme';
import {
  GlassHeader,
  GlassCard,
  GlassInput,
  GlassButton,
  GlassModal,
  SkeletonBox,
} from '../components/glass';

const parseLocalDate = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconBox}>
        <Ionicons name={icon as any} size={18} color={theme.colors.primary} />
      </View>
      <View style={styles.infoTextBox}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen({ navigation }: any) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [country, setCountry] = useState('');
  const [language, setLanguage] = useState('');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(
    birthDate ? parseLocalDate(birthDate) : new Date()
  );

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

  const languageOptions = [
    { label: 'Español', value: 'es' },
    { label: 'Inglés', value: 'en' },
    { label: 'Portugués', value: 'pt' },
    { label: 'Francés', value: 'fr' },
    { label: 'Alemán', value: 'de' },
  ];

  const countryLabel = countryOptions.find((c) => c.value === country)?.label || country;
  const languageLabel = languageOptions.find((l) => l.value === language)?.label || language;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const userId = await AsyncStorage.getItem('userId');

        if (!token || !userId) {
          navigation.replace('Login');
          return;
        }

        const res = await axios.get(`${ENV.API_URL}/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(res.data);
        setFullName(res.data.fullName || '');
        setBirthDate(res.data.birthDate?.slice(0, 10) || '');
        setCountry(res.data.country || '');
        setLanguage(res.data.language || '');
      } catch (err: any) {
        if (err.response?.status === 401 || err.response?.status === 404) {
          navigation.replace('Login');
        } else {
          Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo cargar el perfil' });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('userId');
      await axios.put(
        `${ENV.API_URL}/users/${userId}`,
        {
          fullName,
          birthDate: birthDate ? new Date(birthDate).toISOString() : undefined,
          country,
          language,
          favoriteGenres: [],
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Toast.show({ type: 'success', text1: '✅ Perfil actualizado' });
      setEditing(false);
    } catch {
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo guardar' });
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Eliminar cuenta',
      'Serás redirigido a nuestra página web para completar el proceso.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          style: 'destructive',
          onPress: () => Linking.openURL('https://recomiendameapp.cl/request-delete-account/'),
        },
      ]
    );
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.replace('Login');
  };

  const initials = (user?.name?.charAt(0) || user?.email?.charAt(0) || '?').toUpperCase();

  if (loading) {
    return (
      <View style={styles.container}>
        <GlassHeader title="Perfil" />
        <View style={styles.skeletonWrap}>
          <SkeletonBox width={96} height={96} borderRadius={48} style={{ alignSelf: 'center' }} />
          <SkeletonBox width={180} height={22} style={{ alignSelf: 'center' }} />
          <SkeletonBox height={220} borderRadius={theme.borderRadius.lg} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GlassHeader
        title="Perfil"
        subtitle={user?.email || ''}
        actions={[
          {
            icon: editing ? 'close-outline' : 'create-outline',
            onPress: () => setEditing(!editing),
            accessibilityLabel: editing ? 'Cancelar edición' : 'Editar perfil',
          },
          {
            icon: 'log-out-outline',
            onPress: handleLogout,
            accessibilityLabel: 'Cerrar sesión',
            color: theme.colors.error,
          },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Hero */}
        <View style={styles.heroSection}>
          <View style={styles.avatarWrapper}>
            <LinearGradient colors={theme.gradients.primary} style={styles.avatarGradient}>
              <Text style={styles.avatarInitial}>{initials}</Text>
            </LinearGradient>
          </View>
          <Text style={styles.heroName}>{user?.name || fullName || 'Usuario'}</Text>
          <Text style={styles.heroEmail}>{user?.email || ''}</Text>
        </View>

        {!editing ? (
          <GlassCard variant="elevated" style={styles.card}>
            <Text style={styles.cardTitle}>Información Personal</Text>
            <InfoRow icon="person-outline" label="Nombre" value={fullName} />
            <View style={styles.divider} />
            <InfoRow icon="calendar-outline" label="Fecha de nacimiento" value={birthDate} />
            <View style={styles.divider} />
            <InfoRow icon="location-outline" label="País" value={countryLabel} />
            <View style={styles.divider} />
            <InfoRow icon="language-outline" label="Idioma" value={languageLabel} />
          </GlassCard>
        ) : (
          <GlassCard variant="elevated" style={styles.card}>
            <Text style={styles.cardTitle}>Editar Perfil</Text>

            <GlassInput
              label="Nombre completo"
              leftIcon="person-outline"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Tu nombre completo"
            />

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Fecha de nacimiento</Text>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={styles.dateTrigger}
                activeOpacity={0.8}
              >
                <Ionicons name="calendar-outline" size={18} color={theme.colors.textSecondary} />
                <Text style={[styles.dateText, !birthDate && { color: theme.colors.textTertiary }]}>
                  {birthDate || 'Selecciona una fecha'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <CustomPicker label="País" value={country} onChange={setCountry} options={countryOptions} />
            <CustomPicker label="Idioma" value={language} onChange={setLanguage} options={languageOptions} />

            <GlassButton
              title="Guardar cambios"
              icon="checkmark-circle-outline"
              onPress={handleSave}
              variant="primary"
              fullWidth
            />
          </GlassCard>
        )}

        <GlassCard style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>Zona de peligro</Text>
          <GlassButton
            title="Eliminar mi cuenta"
            icon="trash-outline"
            onPress={handleDeleteAccount}
            variant="outline"
            fullWidth
            textStyle={{ color: theme.colors.error }}
          />
        </GlassCard>
      </ScrollView>

      <GlassModal
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        title="Fecha de nacimiento"
        variant="sheet"
      >
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="spinner"
          maximumDate={new Date()}
          locale="es-ES"
          themeVariant="dark"
          textColor="#fff"
          onChange={(_event: DateTimePickerEvent, selected?: Date) => {
            if (selected) setTempDate(selected);
          }}
        />
        <View style={styles.modalActions}>
          <GlassButton
            title="Cancelar"
            onPress={() => setShowDatePicker(false)}
            variant="outline"
            style={{ flex: 1 }}
          />
          <GlassButton
            title="Aceptar"
            onPress={() => {
              const y = tempDate.getFullYear();
              const m = String(tempDate.getMonth() + 1).padStart(2, '0');
              const d = String(tempDate.getDate()).padStart(2, '0');
              setBirthDate(`${y}-${m}-${d}`);
              setShowDatePicker(false);
            }}
            variant="primary"
            style={{ flex: 1 }}
          />
        </View>
      </GlassModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  skeletonWrap: {
    padding: theme.spacing.lg,
    gap: 16,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 18,
    paddingHorizontal: 24,
  },
  avatarWrapper: {
    marginBottom: 14,
  },
  avatarGradient: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.glow,
  },
  avatarInitial: {
    fontSize: 38,
    fontWeight: '700',
    color: '#fff',
  },
  heroName: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.4,
    marginBottom: 3,
  },
  heroEmail: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  card: {
    marginHorizontal: theme.spacing.md,
    marginTop: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextBox: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  divider: {
    height: theme.glass.hairline,
    backgroundColor: theme.glass.border,
  },
  fieldGroup: {
    marginBottom: theme.spacing.md,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 6,
  },
  dateTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 14,
    minHeight: 48,
    gap: 10,
  },
  dateText: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 15,
  },
  dangerCard: {
    marginHorizontal: theme.spacing.md,
    marginTop: 16,
  },
  dangerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
});
