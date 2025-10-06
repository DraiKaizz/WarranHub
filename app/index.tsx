import React, { useEffect, useState } from 'react';
import {
  NavigationContainer,
  NavigationIndependentTree,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import LoginScreen from '@/user/LoginScreen';
import HomeScreen from '@/screens/HomeScreen';
import RequestScreen from '@/screens/RequestScreen';
import NotifyScreen from '@/screens/NotifyScreen';
import SettingsScreen from '@/screens/SettingScreen';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type TabNavigatorProps = {
  setIsLoggedIn: (value: boolean) => void;
};

const TabNavigator: React.FC<TabNavigatorProps> = ({ setIsLoggedIn }) => {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<string, string> = {
            Home: 'home-outline',
            Request: 'construct-outline',
            Notify: 'notifications-outline',
            Settings: 'settings-outline',
          };
          return (
            <Ionicons
              name={iconMap[route.name] ?? 'ellipse-outline'}
              size={size}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.text,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderRadius: 15,
          height: 65,
          marginHorizontal: 10,
          position: 'absolute',
          bottom: 0,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Request" component={RequestScreen} />
      <Tab.Screen name="Notify" component={NotifyScreen} />
      <Tab.Screen name="Settings">
        {() => <SettingsScreen setIsLoggedIn={setIsLoggedIn} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      const loggedIn = await AsyncStorage.getItem('isLoggedIn');
      setIsLoggedIn(loggedIn === 'true');
      setLoading(false);
    };
    checkLogin();
  }, []);

  if (loading) return null;

  return (
    <ThemeProvider>
      <NavigationIndependentTree>
        <NavigationContainer>
          {isLoggedIn ? (
            <TabNavigator setIsLoggedIn={setIsLoggedIn} />
          ) : (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Login">
                {() => <LoginScreen setIsLoggedIn={setIsLoggedIn} />}
              </Stack.Screen>
            </Stack.Navigator>
          )}
        </NavigationContainer>
      </NavigationIndependentTree>
    </ThemeProvider>
  );
}
