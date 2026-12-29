import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Dimensions,
  StyleSheet,
  Text,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { ENV } from '../config/env';
import { theme } from '../styles/theme';
import {
  GlassHeader,
  GlassCard,
  GlassButton,
  GlassModal,
  EmptyState,
  SkeletonList,
} from '../components/glass';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 3;

type FavoriteItem = {
  id: number;
  tmdb?: {
    id: number;
    title: string;
    posterUrl: string | null;
    mediaType: string;
    releaseDate?: string;
    overview?: string;
    voteAverage?: number;
  };
  title?: string;
  posterUrl?: string | null;
  mediaType?: string;
  releaseDate?: string;
  overview?: string;
};

type Props = {
  userId: string;
  ownerName?: string;
  onLogin: () => void;
  onBack: () => void;
};

export default function SharedFavoritesScreen({ userId, ownerName, onLogin, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<FavoriteItem | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchFavorites = useCallback(
    async (pageNum = 0, append = false) => {
      if (!append) setLoading(true);
      else setLoadingMore(true);

      try {
        const url = `${ENV.API_URL}/favorites/shared/${userId}`;
        const res = await axios.get(url, {
          params: { take: 30, skip: pageNum * 30 },
        });

        const items = res.data.favorites?.items || res.data.items || [];
        const total = res.data.favorites?.total || res.data.total || 0;
        const take = 30;
        const totalPages = Math.ceil(total / take) || 1;

        if (append) {
          setFavorites((prev) => [...prev, ...items]);
        } else {
          setFavorites(items);
        }
        setPage(pageNum);
        setHasMore(pageNum + 1 < totalPages);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    fetchFavorites(0);
  }, [fetchFavorites]);

  const getTitle = (item: FavoriteItem) => item.tmdb?.title || item.title || '';
  const getPoster = (item: FavoriteItem) => item.tmdb?.posterUrl || item.posterUrl;
  const getMediaType = (item: FavoriteItem) => item.tmdb?.mediaType || item.mediaType;
  const getOverview = (item: FavoriteItem) => item.tmdb?.overview || item.overview;
  const getYear = (item: FavoriteItem) => {
    const d = item.tmdb?.releaseDate || item.releaseDate;
    return d ? new Date(d).getFullYear() : null;
  };
  const getVote = (item: FavoriteItem) => item.tmdb?.voteAverage;

  const renderCard = ({ item }: { item: FavoriteItem }) => {
    const poster = getPoster(item);
    const mediaType = getMediaType(item);
    return (
      <TouchableOpacity style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.8}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{mediaType === 'movie' ? 'PEL' : 'SER'}</Text>
        </View>
        {poster ? (
          <Image source={{ uri: poster }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Ionicons name="film-outline" size={32} color={theme.colors.textTertiary} />
          </View>
        )}
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {getTitle(item)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <GlassHeader
        title={ownerName ? `Favoritos de ${ownerName}` : 'Favoritos compartidos'}
        subtitle={`${favorites.length} títulos`}
        leftAction={{
          icon: 'arrow-back',
          onPress: onBack,
          accessibilityLabel: 'Volver',
        }}
        actions={[
          {
            icon: 'log-in-outline',
            onPress: onLogin,
            accessibilityLabel: 'Iniciar sesión',
          },
        ]}
      />

      <GlassCard onPress={onLogin} style={styles.banner} padding={12}>
        <View style={styles.bannerRow}>
          <Ionicons name="sparkles" size={16} color={theme.colors.accentGold} />
          <Text style={styles.bannerText}>
            Regístrate para guardar tus propios favoritos y compartirlos
          </Text>
        </View>
      </GlassCard>

      {loading ? (
        <SkeletonList count={4} />
      ) : error ? (
        <EmptyState
          variant="error"
          title="No se pudo cargar esta lista"
          description="El enlace puede ser inválido o haber expirado."
        />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon="star-outline"
          title="Esta lista está vacía"
          description="Aún no hay títulos guardados en esta colección."
        />
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item, i) => `${item.tmdb?.id ?? item.id ?? i}`}
          numColumns={3}
          contentContainerStyle={[styles.grid, { paddingBottom: Math.max(insets.bottom, 32) }]}
          renderItem={renderCard}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (!loadingMore && hasMore) fetchFavorites(page + 1, true);
          }}
          ListFooterComponent={
            loadingMore ? (
              <View style={{ paddingVertical: 16, alignItems: 'center' }}>
                <ActivityIndicator color={theme.colors.primary} size="small" />
              </View>
            ) : null
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <GlassModal
        visible={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? getTitle(selected) : ''}
        subtitle={
          selected
            ? `${getMediaType(selected) === 'movie' ? 'Película' : 'Serie'}${
                getYear(selected) ? ` · ${getYear(selected)}` : ''
              }`
            : undefined
        }
        variant="sheet"
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeader}>
            {selected && getPoster(selected) ? (
              <Image
                source={{ uri: getPoster(selected)! }}
                style={styles.modalPoster}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.modalPoster, styles.posterPlaceholder]}>
                <Ionicons name="film-outline" size={48} color={theme.colors.textTertiary} />
              </View>
            )}
            <View style={{ flex: 1, marginLeft: 14, justifyContent: 'center' }}>
              {selected && getVote(selected) ? (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={15} color={theme.colors.accentGold} />
                  <Text style={styles.ratingVal}>{getVote(selected)!.toFixed(1)} / 10</Text>
                </View>
              ) : null}
              {selected && getOverview(selected) ? (
                <Text style={styles.overview} numberOfLines={7}>
                  {getOverview(selected)}
                </Text>
              ) : null}
            </View>
          </View>

          <GlassCard variant="subtle" style={styles.ctaBox}>
            <Text style={styles.ctaTitle}>¿Te gusta esta lista?</Text>
            <Text style={styles.ctaSubtitle}>
              Crea tu cuenta gratis y empieza a guardar tus propios favoritos para compartirlos.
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
  banner: { marginHorizontal: 16, marginTop: 12, marginBottom: 10 },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bannerText: { flex: 1, color: theme.colors.textSecondary, fontSize: 12 },
  grid: { paddingHorizontal: 8 },
  card: {
    width: CARD_WIDTH,
    margin: 4,
    borderRadius: theme.borderRadius.sm,
    overflow: 'hidden',
    backgroundColor: theme.glass.surface,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
  },
  badge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(9,10,14,0.82)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
    zIndex: 10,
  },
  badgeText: { fontSize: 8, fontWeight: '700', color: theme.colors.text, letterSpacing: 0.4 },
  poster: { width: '100%', height: CARD_WIDTH * 1.45 },
  posterPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceLight,
  },
  cardInfo: { padding: 7 },
  cardTitle: { fontSize: 11, color: theme.colors.text, fontWeight: '600' },
  modalHeader: { flexDirection: 'row', marginBottom: 16 },
  modalPoster: { width: 108, height: 160, borderRadius: theme.borderRadius.md },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  ratingVal: { color: theme.colors.accentGold, fontWeight: '700', fontSize: 14 },
  overview: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 19 },
  ctaBox: { marginBottom: 8 },
  ctaTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.text, marginBottom: 6 },
  ctaSubtitle: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18, marginBottom: 14 },
});
