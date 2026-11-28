import React, { useRef } from 'react';
import { DefaultTheme, NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { NutritionProvider } from '../context/NutritionContext';
import { track } from '../services/analyticsService';
import Splash from '../components/Splash';
import { colors } from '../theme';
import MainTabs from './MainTabs';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import PrivacyNoticeScreen from '../screens/auth/PrivacyNoticeScreen';
import ScannerScreen from '../screens/main/ScannerScreen';
import CloudScreen from '../screens/main/CloudScreen';

const Stack = createNativeStackNavigator();
const navRef = createNavigationContainerRef();
const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg } };
const screenOptions = { headerShown: false, animation: 'slide_from_right' };

function SignedInStack() {
  return (
    <NutritionProvider>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Scanner" component={ScannerScreen} options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Cloud" component={CloudScreen} />
        <Stack.Screen name="PrivacyNotice" component={PrivacyNoticeScreen} />
      </Stack.Navigator>
    </NutritionProvider>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="PrivacyNotice" component={PrivacyNoticeScreen} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const { status } = useAuth();
  const lastScreen = useRef(null);
  if (status === 'loading') return <Splash />;

  // Evento de Google Analytics por cada pantalla visitada
  const onStateChange = () => {
    const name = navRef.getCurrentRoute()?.name;
    if (name && name !== lastScreen.current) {
      lastScreen.current = name;
      track('screen_view', { screen_name: name });
    }
  };

  return (
    <NavigationContainer ref={navRef} theme={navTheme} onStateChange={onStateChange}>
      {status === 'in' ? <SignedInStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
