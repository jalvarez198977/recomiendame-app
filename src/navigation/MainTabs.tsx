import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { theme } from '../styles/theme';
import { GlassTabBar, GlassTabItemConfig } from '../components/glass';
import HomeScreen from '../screens/HomeScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SeenScreen from '../screens/SeenScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RecommendationsScreen from '../screens/RecommendationsScreen';
import WishListScreen from '../screens/WishListScreen';

const Tab = createBottomTabNavigator();

const TAB_ITEMS: GlassTabItemConfig[] = [
  { key: 'Home', label: 'Inicio', icon: 'home-outline', iconActive: 'home', activeColor: theme.colors.primary },
  { key: 'Recommendations', label: 'Recomienda', icon: 'sparkles-outline', iconActive: 'sparkles', activeColor: theme.colors.primary },
  { key: 'Seen', label: 'Vistos', icon: 'eye-outline', iconActive: 'eye', activeColor: theme.colors.primary },
  { key: 'Favorites', label: 'Favoritos', icon: 'star-outline', iconActive: 'star', activeColor: theme.colors.accentGold },
  { key: 'Wishlist', label: 'Deseados', icon: 'heart-outline', iconActive: 'heart', activeColor: theme.colors.accentPink },
  { key: 'Profile', label: 'Perfil', icon: 'person-outline', iconActive: 'person', activeColor: theme.colors.primary },
];

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigation }) => (
        <GlassTabBar
          items={TAB_ITEMS}
          activeKey={state.routes[state.index]?.name || 'Home'}
          onSelect={(key) => navigation.navigate(key)}
        />
      )}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Inicio' }} />
      <Tab.Screen name="Recommendations" component={RecommendationsScreen} options={{ tabBarLabel: 'Recomienda' }} />
      <Tab.Screen name="Seen" component={SeenScreen} options={{ tabBarLabel: 'Vistos' }} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} options={{ tabBarLabel: 'Favoritos' }} />
      <Tab.Screen name="Wishlist" component={WishListScreen} options={{ tabBarLabel: 'Deseados' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Perfil' }} />
    </Tab.Navigator>
  );
}
