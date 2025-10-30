import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../context/theme/themeContext'; // Uncomment if you use theme context

export default function GenAIScreen() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-secondary-900' : 'bg-gray-50'}`}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Header */}
      <View
        className="flex-row items-center px-4 py-3"
        style={[
          { backgroundColor: isDark ? '#1F2229' : '#ffffff' },
          styles.headerShadow,
        ]}
      >
        <Text className={`text-xl font-bold ml-3 ${isDark ? 'text-white' : 'text-secondary-900'}`}>
          GenAI Assistant
        </Text>
      </View>

      {/* Coming Soon Content */}
      <View className="flex-1 p-6 justify-center items-center">
        <Ionicons
          name="construct-outline"
          size={80}
          color="#6750A4"
          style={{ marginBottom: 16, opacity: 0.8 }}
        />
        <Text className={`text-3xl font-bold mb-3 text-center ${isDark ? 'text-white' : 'text-secondary-900'}`}>
          Coming Soon
        </Text>
        <Text className={`text-base text-center mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          We're working hard to bring our AI assistant to you. It will answer your questions about manufacturing insights, quality data, and more.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
});