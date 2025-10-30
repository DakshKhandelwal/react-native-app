import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../context/theme/themeContext'; // Uncomment if you use theme context

export default function ComingSoonScreen() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const router = useRouter();
  const { moduleName = "Module" } = useLocalSearchParams();

  const handleGoBack = () => {
    router.back();
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-secondary-900' : 'bg-gray-50'}`}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Header with Back Button */}
      <View
        className="flex-row items-center px-4 py-3"
        style={[
          { backgroundColor: isDark ? '#1F2229' : '#ffffff' },
          styles.headerShadow,
        ]}
      >
        <TouchableOpacity
          className="p-2 rounded-full"
          style={styles.backButtonHighlight}
          onPress={handleGoBack}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={isDark ? '#FFFFFF' : '#1F2229'}
          />
        </TouchableOpacity>
        <Text className={`text-xl font-bold ml-3 ${isDark ? 'text-white' : 'text-secondary-900'}`}>
          {moduleName}
        </Text>
      </View>

      {/* Coming Soon Content */}
      <View className="flex-1 justify-center items-center p-6">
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
          We're working hard to bring this feature to you. Stay tuned for updates!
        </Text>

        <TouchableOpacity
          className="rounded-lg py-3 px-6"
          style={{ backgroundColor: '#6750A4' }}
          onPress={handleGoBack}
          activeOpacity={0.8}
        >
          <Text className="text-white font-medium text-base">
            Go Back
          </Text>
        </TouchableOpacity>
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
  backButtonHighlight: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
});