import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';

interface MovieCardProps {
  title: string;
  posterUrl?: string;
  rating?: number;
  overview?: string;
  mediaType?: 'movie' | 'tv';
  platforms?: string[];
  onPress?: () => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  title,
  posterUrl,
  rating,
  overview,
  mediaType,
  platforms,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.82}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={title}
    >
      <View style={styles.posterContainer}>
        {posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            style={styles.poster}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Ionicons name="film-outline" size={34} color={theme.colors.textTertiary} />
          </View>
        )}
        {mediaType && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {mediaType === 'movie' ? 'PELÍCULA' : 'SERIE'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {typeof rating === 'number' && rating > 0 && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color={theme.colors.accentGold} />
              <Text style={styles.rating}>{rating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        {overview ? (
          <Text style={styles.overview} numberOfLines={3}>
            {overview}
          </Text>
        ) : null}

        {platforms && platforms.length > 0 && (
          <View style={styles.platforms}>
            {platforms.slice(0, 3).map((platform, index) => (
              <View key={index} style={styles.platformChip}>
                <Text style={styles.platformText} numberOfLines={1}>
                  {platform}
                </Text>
              </View>
            ))}
            {platforms.length > 3 && (
              <Text style={styles.morePlatforms}>+{platforms.length - 3}</Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: theme.glass.surface,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    ...theme.shadows.sm,
  },
  posterContainer: {
    width: 108,
    height: 160,
    position: 'relative',
    backgroundColor: theme.colors.surfaceAlt,
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  posterPlaceholder: {
    backgroundColor: theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(9, 10, 14, 0.82)',
    borderWidth: theme.glass.hairline,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: 0.6,
  },
  info: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
  },
  header: {
    marginBottom: 6,
  },
  title: {
    fontSize: theme.fontSize.md,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: theme.fontSize.sm,
    fontWeight: '700',
    color: theme.colors.accentGold,
  },
  overview: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 17,
    marginBottom: theme.spacing.sm,
  },
  platforms: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  platformChip: {
    backgroundColor: theme.glass.surfaceSubtle,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.full,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
  },
  platformText: {
    fontSize: 10,
    color: theme.colors.accentCyan,
    fontWeight: '600',
  },
  morePlatforms: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
});
