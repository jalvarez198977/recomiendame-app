// Sistema de Design Tokens — Glass UX Cine Noir (Recomiéndame App)
import { Platform, StyleSheet } from 'react-native';

export const theme = {
  colors: {
    // Fondos (Obsidian & Charcoal)
    background: '#090A0E',
    backgroundDeep: '#050608',
    surface: '#111318',
    surfaceAlt: '#171920',
    surfaceLight: '#1E2028',
    surfaceContainerHigh: '#262932',
    surfaceContainerHighest: '#31343F',
    card: '#161820',
    cardElevated: '#232630',

    // Brand (Cinema Crimson)
    primary: '#E50914',
    primaryDark: '#930007',
    primaryGlow: '#FF3B30',
    primaryMuted: 'rgba(229, 9, 20, 0.16)',

    // Accents
    accent: '#E50914',
    accentMuted: 'rgba(229, 9, 20, 0.16)',
    accentGold: '#F59E0B',
    accentGoldMuted: 'rgba(245, 158, 11, 0.16)',
    accentBlue: '#38BDF8',
    accentBlueMuted: 'rgba(56, 189, 248, 0.16)',
    accentCyan: '#38BDF8',
    accentCyanMuted: 'rgba(56, 189, 248, 0.16)',
    accentGreen: '#10B981',
    accentGreenMuted: 'rgba(16, 185, 129, 0.16)',
    accentPink: '#F43F5E',

    // Texto (WCAG AA sobre #090A0E / #111318)
    text: '#F3F4F8',
    textSecondary: '#A1A5B2',
    textTertiary: '#7C808D',

    // Glass & borders
    glass: 'rgba(22, 24, 31, 0.72)',
    glassLight: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.09)',
    borderLight: 'rgba(255, 255, 255, 0.16)',
    borderSubtle: 'rgba(255, 255, 255, 0.07)',
    borderGlass: 'rgba(255, 255, 255, 0.14)',
    borderActive: '#E50914',

    // Semantic
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#38BDF8',
  },

  // Tokens específicos Glassmorphism (controlado para mantener 60fps)
  glass: {
    surface: 'rgba(22, 24, 31, 0.72)',
    surfaceElevated: 'rgba(32, 35, 44, 0.82)',
    surfaceSubtle: 'rgba(255, 255, 255, 0.05)',
    surfaceHeader: Platform.OS === 'ios' ? 'rgba(11, 12, 17, 0.78)' : 'rgba(13, 15, 20, 0.94)',
    surfaceTabBar: Platform.OS === 'ios' ? 'rgba(16, 18, 24, 0.82)' : 'rgba(18, 20, 27, 0.96)',
    scrim: 'rgba(6, 7, 10, 0.76)',
    border: 'rgba(255, 255, 255, 0.10)',
    borderStrong: 'rgba(255, 255, 255, 0.18)',
    borderHighlight: 'rgba(255, 255, 255, 0.22)',
    hairline: StyleSheet.hairlineWidth > 0 ? Math.max(StyleSheet.hairlineWidth, 1) : 1,
    blurSubtle: 16,
    blurMedium: 24,
    blurStrong: 36,
  },

  // Modo claro opcional (para compatibilidad futura)
  lightColors: {
    background: '#F7F8FA',
    surface: 'rgba(255, 255, 255, 0.78)',
    text: '#111318',
    textSecondary: '#4B5563',
    border: 'rgba(17, 19, 24, 0.10)',
  },

  // Gradients (para usar con LinearGradient)
  gradients: {
    primary: ['#E50914', '#B20710'] as [string, string],
    accent: ['#F59E0B', '#D97706'] as [string, string],
    gold: ['#F59E0B', '#B45309'] as [string, string],
    blue: ['#38BDF8', '#0284C7'] as [string, string],
    cyan: ['#38BDF8', '#0284C7'] as [string, string],
    green: ['#10B981', '#059669'] as [string, string],
    dark: ['#15171E', '#090A0E'] as [string, string],
    card: ['#181A22', '#111318'] as [string, string],
    heroScrim: ['transparent', 'rgba(9, 10, 14, 0.85)', '#090A0E'] as [string, string, string],
    statSeen: ['rgba(229, 9, 20, 0.14)', 'rgba(22, 24, 31, 0.78)'] as [string, string],
    statFav: ['rgba(245, 158, 11, 0.14)', 'rgba(22, 24, 31, 0.78)'] as [string, string],
    statWish: ['rgba(244, 63, 94, 0.14)', 'rgba(22, 24, 31, 0.78)'] as [string, string],
    statRating: ['rgba(56, 189, 248, 0.14)', 'rgba(22, 24, 31, 0.78)'] as [string, string],
    chapiCard: ['rgba(24, 26, 34, 0.88)', 'rgba(14, 18, 28, 0.92)'] as [string, string],
    tabActive: ['#E50914', '#B20710'] as [string, string],
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  borderRadius: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 22,
    xl: 26,
    xxl: 32,
    full: 9999,
  },

  fontSize: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 26,
    xxxl: 32,
  },

  typography: {
    fontFamily: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    }),
  },

  motion: {
    fast: 150,
    normal: 240,
    slow: 360,
    pressScale: 0.97,
  },

  // Sombras suaves por tipo de elemento
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 3,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.36,
      shadowRadius: 14,
      elevation: 6,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.45,
      shadowRadius: 24,
      elevation: 10,
    },
    glow: {
      shadowColor: '#E50914',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.32,
      shadowRadius: 16,
      elevation: 8,
    },
    glowCyan: {
      shadowColor: '#38BDF8',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
      elevation: 8,
    },
    glowAccent: {
      shadowColor: '#F59E0B',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.32,
      shadowRadius: 12,
      elevation: 6,
    },
    glowGold: {
      shadowColor: '#F59E0B',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.32,
      shadowRadius: 12,
      elevation: 6,
    },
  },
};
