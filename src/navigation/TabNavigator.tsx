import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { HomeScreen } from '../screens/HomeScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { MyBookingsScreen } from '../screens/MyBookingsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PropertyDetailScreen } from '../screens/PropertyDetailScreen';
import { BookingScreen } from '../screens/BookingScreen';
import { colors } from '../theme';
import type {
  HomeStackParamList,
  SearchStackParamList,
  TabParamList,
} from '../types';

const Tab = createBottomTabNavigator<TabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const SearchStack = createNativeStackNavigator<SearchStackParamList>();

const HomeStackNavigator: React.FC = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="Home" component={HomeScreen} />
    <HomeStack.Screen
      name="PropertyDetail"
      component={PropertyDetailScreen}
      options={{ headerShown: false, animation: 'slide_from_right' }}
    />
    <HomeStack.Screen
      name="Booking"
      component={BookingScreen}
      options={{
        headerShown: true,
        title: 'Book your stay',
        headerTintColor: colors.textPrimary,
      }}
    />
  </HomeStack.Navigator>
);

const SearchStackNavigator: React.FC = () => (
  <SearchStack.Navigator screenOptions={{ headerShown: false }}>
    <SearchStack.Screen name="Search" component={SearchScreen} />
    <SearchStack.Screen
      name="PropertyDetail"
      component={PropertyDetailScreen}
      options={{ animation: 'slide_from_right' }}
    />
    <SearchStack.Screen
      name="Booking"
      component={BookingScreen}
      options={{
        headerShown: true,
        title: 'Book your stay',
        headerTintColor: colors.textPrimary,
      }}
    />
  </SearchStack.Navigator>
);

export const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          borderTopColor: colors.border,
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconName = (() => {
            switch (route.name) {
              case 'HomeTab':
                return focused ? 'home' : 'home-outline';
              case 'SearchTab':
                return focused ? 'magnify' : 'magnify';
              case 'BookingsTab':
                return focused ? 'calendar-check' : 'calendar-check-outline';
              case 'ProfileTab':
                return focused ? 'account-circle' : 'account-circle-outline';
            }
          })();
          return (
            <MaterialCommunityIcons
              name={iconName as keyof typeof MaterialCommunityIcons.glyphMap}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ title: 'Home' }} />
      <Tab.Screen name="SearchTab" component={SearchStackNavigator} options={{ title: 'Search' }} />
      <Tab.Screen
        name="BookingsTab"
        component={MyBookingsScreen}
        options={{ title: 'Bookings', headerShown: false }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile', headerShown: false }}
      />
    </Tab.Navigator>
  );
};
