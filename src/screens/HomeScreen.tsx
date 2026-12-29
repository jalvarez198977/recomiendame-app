import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  Image,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  StyleSheet,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { ENV } from '../config/env';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';
import { useTrailerOpen } from '../hooks/useTrailerOpen';
import ChapiTip from '../components/ChapiTip';
import {
  GlassHeader,
  GlassCard,
  GlassModal,
  GlassButton,
  EmptyState,
  SkeletonBox,
} from '../components/glass';

const { width } = Dimensions.get('window');

type Recommendation = {
  id: string;
  tmdbId: number;
  title: string;
  overview: string;
  releaseDate: string;
  voteAverage: number;
  popularity?: number;
  mediaType: 'movie' | 'tv';
  reason: string;
  posterUrl: string;
  trailerUrl?: string | null;
  platforms?: string[];
  seen?: boolean;
  favorite?: boolean;
};

export default function HomeScreen() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<Recommendation | null>(null);
  const { openTrailer } = useTrailerOpen();

  const fetchStats = async () => {
    try {
      if (!refreshing) setLoading(true);
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        Toast.show({
          type: 'error',
          text1: 'Sesión no válida',
          text2: 'Por favor inicia sesión nuevamente',
        });
        return;
      }

      try {
        const userRes = await axios.get(`${ENV.API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserName(userRes.data.name || userRes.data.email?.split('@')[0] || 'Usuario');
      } catch {
        setUserName('Usuario');
      }

      const { data } = await axios.get(`${ENV.API_URL}/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let wishlistCount = 0;
      try {
        const wishlistRes = await axios.get(`${ENV.API_URL}/wishlist?take=1&skip=0`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        wishlistCount = wishlistRes.data.wishlist?.total || 0;
      } catch (err) {
        console.log('Error obteniendo wishlist count:', err);
      }

      setStats({
        ...data.stats,
        wishlistTotal: wishlistCount,
      });
    } catch (err: any) {
      console.error('Error al cargar estadísticas:', err);

      if (err.response?.status === 404 || err.response?.data?.message?.includes('No se encontraron')) {
        setStats({
          seenTotal: 0,
          favoriteTotal: 0,
          wishlistTotal: 0,
          ratingsTotal: 0,
          averageRating: null,
          favoriteGenres: [],
          recentRecommendations: [],
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error al cargar estadísticas',
          text2: 'Intenta nuevamente más tarde.',
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const handleMarkSeen = async (item: Recommendation) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await axios.post(
        `${ENV.API_URL}/seen`,
        { tmdbId: item.tmdbId, mediaType: item.mediaType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Toast.show({ type: 'success', text1: 'Marcado como visto', text2: item.title });
      setSelectedItem(null);
      fetchStats();
    } catch {
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo marcar como visto' });
    }
  };

  const handleMarkFavorite = async (item: Recommendation) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await axios.post(
        `${ENV.API_URL}/favorites`,
        { tmdbId: item.tmdbId, mediaType: item.mediaType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Toast.show({ type: 'success', text1: 'Agregado a favoritos', text2: item.title });
      setSelectedItem(null);
      fetchStats();
    } catch {
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo agregar a favoritos' });
    }
  };

  const handleMarkWishlist = async (item: Recommendation) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await axios.post(
        `${ENV.API_URL}/wishlist`,
        { tmdbId: item.tmdbId, mediaType: item.mediaType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Toast.show({ type: 'success', text1: 'Agregado a wishlist', text2: item.title });
      setSelectedItem(null);
      fetchStats();
    } catch {
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo agregar a wishlist' });
    }
  };

  const getChapiMessage = (s: typeof stats): string => {
    if (!s) return '¡Hola! Soy Chapi, tu asistente de entretenimiento 🎬';
    if (s.wishlistTotal > 10) return `Tienes ${s.wishlistTotal} pelis en tu wishlist. ¡Hora de ponerse al día! 🍿`;
    if (s.seenTotal === 0) return '¡Empieza a marcar lo que ves y te daré mejores recomendaciones! 👀';
    if (s.ratingsTotal === 0) return 'Califica lo que has visto y afinaré tus recomendaciones 🎯';
    if (s.averageRating >= 4.5) return '¡Qué buen gusto tienes! Promedio de ' + s.averageRating.toFixed(1) + ' estrellas ⭐';
    if (s.favoriteTotal > 20) return `${s.favoriteTotal} favoritos... ¡eres todo un cinéfilo! 🏆`;
    if (s.seenTotal > 50) return `¡${s.seenTotal} títulos vistos! Impresionante colección 🎖️`;
    return `Llevas ${s.seenTotal} títulos vistos. ¡Sigue así! 🚀`;
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <GlassHeader title="Recomiéndame" subtitle="Cargando tu resumen..." />
        <View style={styles.skeletonWrap}>
          <SkeletonBox height={86} borderRadius={theme.borderRadius.xl} />
          <View style={styles.skeletonGrid}>
            <SkeletonBox width="48%" height={116} borderRadius={theme.borderRadius.lg} />
            <SkeletonBox width="48%" height={116} borderRadius={theme.borderRadius.lg} />
            <SkeletonBox width="48%" height={116} borderRadius={theme.borderRadius.lg} />
            <SkeletonBox width="48%" height={116} borderRadius={theme.borderRadius.lg} />
          </View>
          <SkeletonBox height={82} borderRadius={theme.borderRadius.lg} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GlassHeader
        title={`Hola, ${userName || 'Cinéfilo'}`}
        subtitle="Tu resumen cinematográfico"
        actions={[
          {
            icon: 'refresh-outline',
            onPress: onRefresh,
            accessibilityLabel: 'Actualizar resumen',
          },
        ]}
      />

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: theme.spacing.md, paddingBottom: 110 }}
      >
        {stats ? (
          <>
            <ChapiTip message={getChapiMessage(stats)} />

            {/* Stats Grid Glass */}
            <View style={styles.statsGrid}>
              <GlassCard style={styles.statCard} padding={theme.spacing.md}>
                <View style={[styles.statIconContainer, { backgroundColor: theme.colors.primaryMuted }]}>
                  <Ionicons name="eye" size={18} color={theme.colors.primaryGlow} />
                </View>
                <Text style={styles.statValue}>{stats.seenTotal || 0}</Text>
                <Text style={styles.statLabel}>VISTOS</Text>
              </GlassCard>

              <GlassCard style={styles.statCard} padding={theme.spacing.md}>
                <View style={[styles.statIconContainer, { backgroundColor: theme.colors.accentGoldMuted }]}>
                  <Ionicons name="star" size={18} color={theme.colors.accentGold} />
                </View>
                <Text style={[styles.statValue, { color: '#FCD34D' }]}>{stats.favoriteTotal || 0}</Text>
                <Text style={styles.statLabel}>FAVORITOS</Text>
              </GlassCard>

              <GlassCard style={styles.statCard} padding={theme.spacing.md}>
                <View style={[styles.statIconContainer, { backgroundColor: 'rgba(244, 63, 94, 0.16)' }]}>
                  <Ionicons name="bookmark" size={18} color={theme.colors.accentPink} />
                </View>
                <Text style={[styles.statValue, { color: '#FDA4AF' }]}>{stats.wishlistTotal || 0}</Text>
                <Text style={styles.statLabel}>DESEADOS</Text>
              </GlassCard>

              <GlassCard style={styles.statCard} padding={theme.spacing.md}>
                <View style={[styles.statIconContainer, { backgroundColor: theme.colors.accentBlueMuted }]}>
                  <Ionicons name="film" size={18} color={theme.colors.accentBlue} />
                </View>
                <Text style={[styles.statValue, { color: '#7DD3FC' }]}>{stats.ratingsTotal || 0}</Text>
                <Text style={styles.statLabel}>RATINGS</Text>
              </GlassCard>
            </View>

            {/* Rating Card */}
            {stats.averageRating != null && (
              <GlassCard variant="elevated" style={styles.ratingCard}>
                <View style={styles.ratingContent}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.ratingLabelRow}>
                      <Ionicons name="sparkles" size={14} color={theme.colors.accentGold} />
                      <Text style={styles.ratingLabel}>Puntuación Promedio</Text>
                    </View>
                    <Text style={styles.ratingDescription}>
                      Calculado sobre {stats.ratingsTotal} títulos calificados
                    </Text>
                  </View>
                  <LinearGradient
                    colors={theme.gradients.gold}
                    style={styles.ratingCircle}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.ratingText}>{stats.averageRating.toFixed(1)}</Text>
                    <Ionicons name="star" size={10} color="#fff" style={{ marginTop: -2 }} />
                  </LinearGradient>
                </View>
              </GlassCard>
            )}

            {/* Recomendaciones recientes */}
            {stats.recentRecommendations?.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleRow}>
                    <Ionicons name="flame" size={18} color={theme.colors.primary} />
                    <Text style={styles.sectionTitle}>Para ti</Text>
                  </View>
                  <Text style={styles.sectionSubtitle}>CURADO POR IA</Text>
                </View>
                <FlatList
                  horizontal
                  data={stats.recentRecommendations}
                  keyExtractor={(item: Recommendation) => item.tmdbId.toString()}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.recommendationsContainer}
                  renderItem={({ item }: { item: Recommendation }) => (
                    <TouchableOpacity
                      style={styles.movieCard}
                      activeOpacity={0.82}
                      onPress={() => setSelectedItem(item)}
                    >
                      <Image
                        source={{ uri: item.posterUrl }}
                        style={styles.moviePoster}
                        resizeMode="cover"
                      />
                      <LinearGradient
                        colors={['transparent', 'rgba(9,10,14,0.35)', 'rgba(9,10,14,0.92)']}
                        style={styles.movieCardOverlay}
                      />
                      {item.mediaType && (
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>
                            {item.mediaType === 'movie' ? 'PELÍCULA' : 'SERIE'}
                          </Text>
                        </View>
                      )}
                      {item.voteAverage != null && item.voteAverage > 0 && (
                        <View style={styles.ratingBadge}>
                          <Ionicons name="star" size={10} color={theme.colors.accentGold} />
                          <Text style={styles.ratingBadgeText}>{item.voteAverage.toFixed(1)}</Text>
                        </View>
                      )}
                      <View style={styles.movieCardFooter}>
                        <Text style={styles.movieCardTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}
          </>
        ) : (
          <EmptyState
            icon="film-outline"
            title="Sin datos disponibles"
            description="Desliza hacia abajo o vuelve a intentarlo para cargar tu resumen."
            actionLabel="Reintentar"
            onAction={onRefresh}
          />
        )}
      </ScrollView>

      {/* Modal de detalles Glass */}
      <GlassModal
        visible={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title}
        subtitle={
          selectedItem
            ? `${selectedItem.mediaType === 'movie' ? 'Película' : 'Serie'}${
                selectedItem.releaseDate ? ` · ${new Date(selectedItem.releaseDate).getFullYear()}` : ''
              }`
            : undefined
        }
        variant="sheet"
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeader}>
            {selectedItem?.posterUrl ? (
              <Image
                source={{ uri: selectedItem.posterUrl }}
                style={styles.modalPoster}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.modalPoster, styles.posterPlaceholder]}>
                <Ionicons name="film-outline" size={48} color={theme.colors.textTertiary} />
              </View>
            )}

            <View style={styles.modalHeaderInfo}>
              {selectedItem?.voteAverage != null && selectedItem.voteAverage > 0 && (
                <View style={styles.modalRating}>
                  <Ionicons name="star" size={16} color={theme.colors.accentGold} />
                  <Text style={styles.modalRatingText}>{selectedItem.voteAverage.toFixed(1)} / 10</Text>
                </View>
              )}
              {selectedItem?.overview ? (
                <Text style={styles.modalOverview} numberOfLines={7}>
                  {selectedItem.overview}
                </Text>
              ) : null}
            </View>
          </View>

          {selectedItem?.reason ? (
            <GlassCard variant="subtle" padding={12} style={styles.reasonSection}>
              <Text style={styles.reasonLabel}>POR QUÉ TE LA RECOMENDAMOS</Text>
              <Text style={styles.reasonText}>{selectedItem.reason}</Text>
            </GlassCard>
          ) : null}

          {selectedItem?.platforms && selectedItem.platforms.length > 0 && (
            <View style={styles.modalSection}>
              <Text style={styles.platformsTitle}>Disponible en</Text>
              <View style={styles.platformsContainer}>
                {selectedItem.platforms.map((platform: string, index: number) => (
                  <View key={index} style={styles.platformChip}>
                    <Text style={styles.platformText}>{platform}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.modalActions}>
            {selectedItem?.trailerUrl && (
              <GlassButton
                title="Ver Trailer"
                icon="play-circle-outline"
                variant="primary"
                onPress={() => {
                  if (selectedItem?.trailerUrl) {
                    openTrailer(selectedItem.trailerUrl, selectedItem.tmdbId);
                    setSelectedItem(null);
                  }
                }}
                fullWidth
              />
            )}

            <View style={styles.actionRow}>
              <GlassButton
                title="Visto"
                icon="eye-outline"
                variant="secondary"
                size="small"
                onPress={() => selectedItem && handleMarkSeen(selectedItem)}
                style={{ flex: 1 }}
              />
              <GlassButton
                title="Favorito"
                icon="star-outline"
                variant="secondary"
                size="small"
                onPress={() => selectedItem && handleMarkFavorite(selectedItem)}
                style={{ flex: 1 }}
              />
              <GlassButton
                title="Wishlist"
                icon="bookmark-outline"
                variant="secondary"
                size="small"
                onPress={() => selectedItem && handleMarkWishlist(selectedItem)}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </ScrollView>
      </GlassModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  skeletonWrap: {
    padding: theme.spacing.md,
    gap: 16,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.md,
    gap: 10,
  },
  statCard: {
    width: (width - theme.spacing.md * 2 - 10) / 2,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  ratingCard: {
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  ratingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  ratingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  ratingLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text,
  },
  ratingDescription: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  ratingCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
  },
  section: {
    marginTop: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    letterSpacing: 1,
  },
  recommendationsContainer: {
    paddingHorizontal: theme.spacing.md,
    gap: 12,
  },
  movieCard: {
    width: 142,
    height: 214,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: theme.glass.surface,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    position: 'relative',
  },
  moviePoster: {
    width: '100%',
    height: '100%',
  },
  movieCardOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(9,10,14,0.82)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: 0.5,
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(9,10,14,0.82)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.accentGold,
  },
  movieCardFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
  },
  movieCardTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
  },
  modalHeader: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  modalPoster: {
    width: 104,
    height: 156,
    borderRadius: theme.borderRadius.md,
  },
  posterPlaceholder: {
    backgroundColor: theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeaderInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  modalRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  modalRatingText: {
    color: theme.colors.accentGold,
    fontWeight: '700',
    fontSize: 14,
  },
  modalOverview: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 19,
  },
  reasonSection: {
    marginBottom: 14,
  },
  reasonLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.accentCyan,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 13,
    color: theme.colors.text,
    lineHeight: 18,
  },
  modalSection: {
    marginBottom: 16,
  },
  platformsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  platformsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  platformChip: {
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.full,
  },
  platformText: {
    fontSize: 12,
    color: theme.colors.accentCyan,
    fontWeight: '600',
  },
  modalActions: {
    gap: 10,
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
});
