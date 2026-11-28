import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ClipboardList, Footprints, MapPin, Search, User, Users } from 'lucide-react-native';
import { colors } from '../theme';
import DiaryScreen from '../screens/main/DiaryScreen';
import FoodsScreen from '../screens/main/FoodsScreen';
import ActivityScreen from '../screens/main/ActivityScreen';
import MapScreen from '../screens/main/MapScreen';
import ContactsScreen from '../screens/main/ContactsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';

const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'Diary', title: 'Diario', icon: ClipboardList, component: DiaryScreen },
  { name: 'Foods', title: 'Alimentos', icon: Search, component: FoodsScreen },
  { name: 'Activity', title: 'Actividad', icon: Footprints, component: ActivityScreen },
  { name: 'Map', title: 'Mapa', icon: MapPin, component: MapScreen },
  { name: 'Contacts', title: 'Contactos', icon: Users, component: ContactsScreen },
  { name: 'Profile', title: 'Perfil', icon: User, component: ProfileScreen },
];

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      {TABS.map(({ name, title, icon: Icon, component }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{ title, tabBarIcon: ({ color, size }) => <Icon size={size - 2} color={color} strokeWidth={2.2} /> }}
        />
      ))}
    </Tab.Navigator>
  );
}
