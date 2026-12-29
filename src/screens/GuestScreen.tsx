import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  Text,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { ENV } from '../config/env';
import { theme } from '../styles/theme';
import {
  GlassHeader,
  GlassInput,
  GlassCard,
  GlassButton,
  GlassModal,
  EmptyState,
  SkeletonList,
} from '../components/glass';

const { width } = Dimensions.get('window');
const TMDB_BASE = 'https://api.themoviedb.org/3';
const POSTER_BASE = 'https://image.tmdb.org/t/p/w342';

type Movie = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  overview: string;
  media_type?: string;
};

const CARD_W = (width - 24 - 16) / 3;

export default function GuestScreen({ onLogin }: { onLogin: () => void }) {
  const insets = useSafeAreaInsets();
  const [popular, setPopular] = useState<Movie[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Movie | null>(null);

  useEffect(() => {
    fetchPopular();
  }, []);

  const fetchPopular = async () => {
    try {
      const [movies, shows] = await Promise.all([
        axios.get(`${TMDB_BASE}/movie/popular`, {
          params: { api_key: ENV.TMDB_API_KEY, language: 'es-ES', page: 1 },
        }),
        axios.get(`${TMDB_BASE}/tv/popular`, {
          params: { api_key: ENV.TMDB_API_KEY, language: 'es-ES', page: 1 },
        }),
      ]);
      const combined = [
        ...movies.data.results.slice(0, 10).map((m: Movie) => ({ ...m, media_type: 'movie' })),
        ...shows.data.results.slice(0, 10).map((s: Movie) => ({ ...s, media_type: 'tv' })),
      ].sort(() => Math.random() - 0.5);
      setPopular(combined);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback(async (text: string) => {
    setQuery(text);
    if (text.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await axios.get(`${TMDB_BASE}/search/multi`, {
        params: { api_key: ENV.TMDB_API_KEY, language: 'es-ES', query: text, page: 1 },
      });
      setSearchResults(
        res.data.results.filter((r: any) => r.media_type !== 'person' && r.poster_path)
      );
    } catch {
    } finally {
      setSearching(false);
    }
  }, []);

  const displayTitle = (item: Movie) => item.title || item.name || '';
  const displayYear = (item: Movie) => {
    const d = item.release_date || item.first_air_date;
    return d ? new Date(d).getFullYear() : '';
  };

  const data = query.trim().length >= 2 ? searchResults : popular;
  const isSearchMode = query.trim().length >= 2;

  const renderCard = ({ item }: { item: Movie }) => (
    <TouchableOpacity style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.8}>
      {item.poster_path ? (
        <Image source={{ uri: `${POSTER_BASE}${item.poster_path}` }} style={styles.poster} resizeMode="cover" />
      ) : (
        <View style={[styles.poster, styles.posterPlaceholder]}>
          <Ionicons name="film-outline" size={32} color={theme.colors.textTertiary} />
        </View>
      )}
      <LinearGradient colors={['transparent', 'rgba(9,10,14,0.88)']} style={styles.cardGradient} />
      <View style={styles.cardBadge}>
        <Text style={styles.cardBadgeText}>{item.media_type === 'movie' ? 'PELI' : 'SERIE'}</Text>
      </View>
      {item.vote_average > 0 && (
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={9} color={theme.colors.accentGold} />
          <Text style={styles.ratingText}>{item.vote_average.toFixed(1)}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <GlassHeader
        title="Explorar"
        subtitle="Películas y series populares"
        actions={[
          {
            icon: 'log-in-outline',
            onPress: onLogin,
            accessibilityLabel: 'Ingresar',
          },
        ]}
      />

      <View style={styles.searchWrap}>
        <GlassInput
          placeholder="Buscar películas o series..."
          value={query}
          onChangeText={(t) => {
            handleSearch(t);
          }}
          leftIcon="search-outline"
          showClear
          autoCorrect={false}
          containerStyle={{ marginBottom: 0 }}
        />
      </View>

      {!isSearchMode && (
        <GlassCard onPress={onLogin} style={styles.ctaBanner} padding={14}>
          <View style={styles.ctaRow}>
            <View style={styles.ctaBannerIcon}>
              <Ionicons name="sparkles" size={18} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ctaBannerTitle}>¿Quieres recomendaciones personalizadas?</Text>
              <Text style={styles.ctaBannerSub}>Regístrate o inicia sesión gratis →</Text>
            </View>
          </View>
        </GlassCard>
      )}

      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => `${item.media_type}-${item.id}`}
          numColumns={3}
          contentContainerStyle={[styles.grid, { paddingBottom: Math.max(insets.bottom, 24) }]}
          renderItem={renderCard}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            searching ? (
              <ActivityIndicator color={theme.colors.primary} size="small" style={{ marginVertical: 10 }} />
            ) : null
          }
          ListEmptyComponent={
            isSearchMode && !searching ? (
              <EmptyState
                icon="search-outline"
                title="Sin resultados"
                description={`No encontramos coincidencias para "${query}".`}
              />
            ) : null
          }
        />
      )}

      <GlassModal
        visible={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? displayTitle(selected) : ''}
        subtitle={
          selected
            ? `${selected.media_type === 'movie' ? 'Película' : 'Serie'}${
                displayYear(selected) ? ` · ${displayYear(selected)}` : ''
              }`
            : undefined
        }
        variant="sheet"
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeader}>
            {selected?.poster_path ? (
              <Image
                source={{ uri: `${POSTER_BASE}${selected.poster_path}` }}
                style={styles.modalPoster}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.modalPoster, styles.posterPlaceholder]}>
                <Ionicons name="film-outline" size={44} color={theme.colors.textTertiary} />
              </View>
            )}
            <View style={{ flex: 1, marginLeft: 14, justifyContent: 'center' }}>
              {selected && selected.vote_average > 0 && (
                <View style={styles.modalMeta}>
                  <Ionicons name="star" size={16} color={theme.colors.accentGold} />
                  <Text style={styles.modalRating}>{selected.vote_average.toFixed(1)} / 10</Text>
                </View>
              )}
              {selected?.overview ? (
                <Text style={styles.overview} numberOfLines={7}>
                  {selected.overview}
                </Text>
              ) : null}
            </View>
          </View>

          <GlassCard variant="subtle" style={styles.ctaBox}>
            <Text style={styles.ctaTitle}>
              ¿Te gusta esta {selected?.media_type === 'movie' ? 'película' : 'serie'}?
            </Text>
            <Text style={styles.ctaDesc}>
              Crea una cuenta gratis y obtén recomendaciones personalizadas basadas en tus gustos.
            </Text>
            <GlassButton
              title="Crear cuenta gratis"
              icon="person-add"
              onPress={onLogin}
              variant="primary"
              fullWidth
            />
          </GlassCard>
        </ScrollView>
      </GlassModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10 },
  ctaBanner: { marginHorizontal: 16, marginBottom: 12 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ctaBannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaBannerTitle: { fontSize: 13, fontWeight: '700', color: theme.colors.text, marginBottom: 2 },
  ctaBannerSub: { fontSize: 12, color: theme.colors.textSecondary, fontWeight: '500' },
  grid: { paddingHorizontal: 10 },
  card: {
    width: CARD_W,
    margin: 3,
    borderRadius: theme.borderRadius.sm,
    overflow: 'hidden',
    backgroundColor: theme.glass.surface,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    position: 'relative',
  },
  poster: { width: '100%', height: 155 },
  posterPlaceholder: { backgroundColor: theme.colors.surfaceLight, justifyContent: 'center', alignItems: 'center' },
  cardGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 50 },
  cardBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(9,10,14,0.82)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
  },
  cardBadgeText: { fontSize: 8, fontWeight: '700', color: theme.colors.text, letterSpacing: 0.4 },
  ratingBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(9,10,14,0.82)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: { fontSize: 9, fontWeight: '700', color: theme.colors.accentGold },
  modalHeader: { flexDirection: 'row', marginBottom: 16 },
  modalPoster: { width: 108, height: 160, borderRadius: theme.borderRadius.md },
  modalMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  modalRating: { color: theme.colors.accentGold, fontWeight: '700', fontSize: 14 },
  overview: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 19 },
  ctaBox: { marginBottom: 8 },
  ctaTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.text, marginBottom: 6 },
  ctaDesc: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18, marginBottom: 14 },
});
