import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/theme/themeContext';

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  showToggle?: boolean;
  isToggled?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
}

function SettingItem({
  icon,
  title,
  subtitle,
  showToggle = false,
  isToggled = false,
  onToggle,
  onPress,
}: SettingItemProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const handlePress = () => {
    if (showToggle && onToggle) {
      onToggle(!isToggled);
    } else if (onPress) {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      className={`flex-row items-center p-4 mb-3 rounded-lg ${isDark ? 'bg-secondary-800' : 'bg-white'}`}
      style={styles.cardShadow}
    >
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-4"
        style={{ backgroundColor: '#6750A4' }}
      >
        <Ionicons name={icon as any} size={22} color="white" />
      </View>

      <View className="flex-1">
        <Text className={`font-semibold text-base ${isDark ? 'text-white' : 'text-secondary-900'}`}>
          {title}
        </Text>
        {subtitle && (
          <Text className={`text-sm mt-0.5 ${isDark ? 'text-secondary-400' : 'text-secondary-600'}`}>
            {subtitle}
          </Text>
        )}
      </View>

      {showToggle ? (
        <Switch
          value={isToggled}
          onValueChange={onToggle}
          trackColor={{ false: '#767577', true: '#D6BBFB' }}
          thumbColor={isToggled ? '#6750A4' : '#f4f3f4'}
        />
      ) : (
        <Ionicons
          name="chevron-forward"
          size={20}
          color={isDark ? '#9BAACE' : '#5D667C'}
        />
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const router = useRouter();

  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [userInitial, setUserInitial] = useState('N');

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedEmail = await AsyncStorage.getItem('email');
        const storedUsername = await AsyncStorage.getItem('username');

        if (storedEmail) setEmail(storedEmail);
        if (storedUsername) {
          setUsername(storedUsername);
          setUserInitial(storedUsername.charAt(0).toUpperCase());
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };

    loadUserData();
  }, []);

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.multiRemove([
              'userToken',
              'userId',
              'username',
              'global_tenant_id',
              'tenant_name',
              'email',
              'role_id',
              'company_logo',
            ]);
            router.replace('/login');
          } catch (error) {
            console.error('Error during logout:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-secondary-900' : 'bg-secondary-50'}`}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View
          className={`rounded-lg p-5 mb-6 items-center ${isDark ? 'bg-secondary-800' : 'bg-white'}`}
          style={styles.cardShadow}
        >
          <View
            className="w-24 h-24 rounded-full items-center justify-center mb-4"
            style={{ backgroundColor: '#6750A4' }}
          >
            <Text className="text-white text-4xl font-bold">{userInitial}</Text>
          </View>

          <Text className={`text-xl font-bold mb-1 ${isDark ? 'text-white' : 'text-secondary-900'}`}>
            {username || 'Nuron User'}
          </Text>

          <Text className={`text-base ${isDark ? 'text-secondary-400' : 'text-secondary-600'}`}>
            {email || 'user@nuronai.com'}
          </Text>
        </View>

        {/* Settings Group */}
        <Text className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-secondary-800'}`}>
          App Settings
        </Text>

        <SettingItem
          icon="notifications-outline"
          title="Notifications"
          subtitle="Manage your notification preferences"
          onPress={() => {}}
        />

        <SettingItem
          icon="moon-outline"
          title="Dark Mode"
          showToggle
          isToggled={isDark}
          onToggle={toggleTheme}
        />

        <SettingItem
          icon="lock-closed-outline"
          title="Privacy"
          subtitle="Manage app permissions and data"
          onPress={() => {}}
        />

        <SettingItem
          icon="language-outline"
          title="Language"
          subtitle="English (US)"
          onPress={() => {}}
        />

        {/* Account Group */}
        <Text className={`text-lg font-semibold mt-4 mb-3 ${isDark ? 'text-white' : 'text-secondary-800'}`}>
          Account
        </Text>

        <SettingItem
          icon="person-outline"
          title="Personal Information"
          subtitle="View and edit your profile details"
          onPress={() => {}}
        />

        <SettingItem
          icon="shield-checkmark-outline"
          title="Security"
          subtitle="Manage account security settings"
          onPress={() => {}}
        />

        <SettingItem
          icon="help-circle-outline"
          title="Help & Support"
          subtitle="Get help with Nuron app"
          onPress={() => {}}
        />

        {/* Logout Button */}
        <TouchableOpacity
          className={`mt-6 p-4 items-center justify-center rounded-lg ${isDark ? 'bg-secondary-800' : 'bg-white'}`}
          style={styles.cardShadow}
          onPress={handleLogout}
        >
          <Text className="text-error-600 font-semibold text-base">Log Out</Text>
        </TouchableOpacity>

        <View className="h-10" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});