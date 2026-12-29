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

type WishItem = {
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

export default function SharedWishListScreen({ userId, ownerName, onLogin, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<WishItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<WishItem | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchWishList = useCallback(
    async (pageNum = 0, append = false) => {
      if (!append) setLoading(true);
      else setLoadingMore(true);
      try {
        const res = await axios.get(`${ENV.API_URL}/wishlist/shared/${userId}`, {
          params: { take: 30, skip: pageNum * 30 },
        });
        const data = res.data.wishlist?.items || res.data.items || [];
        const total = res.data.wishlist?.total || res.data.total || 0;
        const totalPages = Math.ceil(total / 30) || 1;
        setItems((prev) => (append ? [...prev, ...data] : data));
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
    fetchWishList(0);
  }, [fetchWishList]);

  const getTitle = (i: WishItem) => i.tmdb?.title || i.title || '';
  const getPoster = (i: WishItem) => i.tmdb?.posterUrl || i.posterUrl;
  const getType = (i: WishItem) => i.tmdb?.mediaType || i.mediaType;
  const getOverview = (i: WishItem) => i.tmdb?.overview || i.overview;
  const getYear = (i: WishItem) => {
    const d = i.tmdb?.releaseDate || i.releaseDate;
    return d ? new Date(d).getFullYear() : null;
  };
  const getVote = (i: WishItem) => i.tmdb?.voteAverage;

  const renderCard = ({ item }: { item: WishItem }) => {
    const poster = getPoster(item);
    return (
      <TouchableOpacity style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.8}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{getType(item) === 'movie' ? 'PEL' : 'SER'}</Text>
        </View>
        {poster ? (
          <Image source={{ uri: poster }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Ionicons name="heart-outline" size={32} color={theme.colors.textTertiary} />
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
        title={ownerName ? `Wishlist de ${ownerName}` : 'Wishlist compartida'}
        subtitle={`${items.length} títulos`}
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
          <Ionicons name="heart" size={16} color={theme.colors.accentPink} />
          <Text style={styles.bannerText}>
            Regístrate para crear tu propia wishlist y compartirla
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
      ) : items.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="Esta wishlist está vacía"
          description="Aún no hay títulos guardados en esta lista."
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item, i) => `${item.tmdb?.id ?? item.id ?? i}`}
          numColumns={3}
          contentContainerStyle={[styles.grid, { paddingBottom: Math.max(insets.bottom, 32) }]}
          renderItem={renderCard}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (!loadingMore && hasMore) fetchWishList(page + 1, true);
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
            ? `${getType(selected) === 'movie' ? 'Película' : 'Serie'}${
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
                <Ionicons name="heart-outline" size={48} color={theme.colors.textTertiary} />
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
              Crea tu cuenta gratis y empieza a guardar tus propios deseados para compartirlos.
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
