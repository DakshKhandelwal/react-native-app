import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/theme/themeContext'; 

export default function TabLayout() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const router = useRouter();

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const userToken = await AsyncStorage.getItem('userToken');
        if (!userToken) {
          router.replace('/login');
        }
      } catch (error) {
        console.error('Error checking authentication status:', error);
        router.replace('/login');
      }
    };
    checkLoginStatus();
  }, []);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#1B91ED',
        tabBarInactiveTintColor: isDark ? '#9BAACE' : '#5D667C',
        tabBarStyle: {
          backgroundColor: isDark ? '#1F2229' : '#FFFFFF',
          borderTopColor: isDark ? '#3E4452' : '#EBEEF5',
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="genAI"
        options={{
          title: 'GenAI',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble-ellipses" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}