import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  Animated,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../context/theme/themeContext';

interface ModuleCardProps {
  title: string;
  subtitle: string;
  color: string;
  patternColor: string;
  patternHighlightColor: string;
  onPress: () => void;
  patternType: 'circles' | 'rectangles' | 'triangles' | 'lines';
}

function ModuleCard({
  title,
  subtitle,
  color,
  patternColor,
  patternHighlightColor,
  onPress,
  patternType,
}: ModuleCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="mb-5 rounded-lg overflow-hidden"
      style={[{ backgroundColor: color, height: 120 }, styles.cardShadow]}
      activeOpacity={0.85}
    >
      {/* Background Pattern */}
      <View
        className="absolute right-0 top-0 h-full"
        style={{
          width: 125,
          backgroundColor: patternColor,
          borderTopRightRadius: 8,
          borderBottomRightRadius: 8,
        }}
      >
        {patternType === 'circles' && (
          <>
            <View
              className="absolute rounded-full"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.6,
                width: 70,
                height: 70,
                right: 5,
                top: 30,
              }}
            />
            <View
              className="absolute rounded-full"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.4,
                width: 50,
                height: 50,
                right: 50,
                top: 60,
              }}
            />
            <View
              className="absolute rounded-full"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.5,
                width: 30,
                height: 30,
                right: 25,
                top: 15,
              }}
            />
          </>
        )}

        {patternType === 'rectangles' && (
          <>
            <View
              className="absolute"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.6,
                width: 40,
                height: 40,
                right: 65,
                top: 20,
              }}
            />
            <View
              className="absolute"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.4,
                width: 30,
                height: 30,
                right: 15,
                top: 40,
              }}
            />
            <View
              className="absolute"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.6,
                width: 20,
                height: 20,
                right: 35,
                top: 80,
              }}
            />
          </>
        )}

        {patternType === 'triangles' && (
          <>
            <View
              className="absolute"
              style={{
                width: 0,
                height: 0,
                backgroundColor: 'transparent',
                borderStyle: 'solid',
                borderLeftWidth: 20,
                borderRightWidth: 20,
                borderBottomWidth: 40,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
                borderBottomColor: patternHighlightColor,
                opacity: 0.6,
                transform: [{ rotate: '180deg' }],
                right: 50,
                top: 20,
              }}
            />
            <View
              className="absolute"
              style={{
                width: 0,
                height: 0,
                backgroundColor: 'transparent',
                borderStyle: 'solid',
                borderLeftWidth: 15,
                borderRightWidth: 15,
                borderBottomWidth: 30,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
                borderBottomColor: patternHighlightColor,
                opacity: 0.4,
                transform: [{ rotate: '180deg' }],
                right: 20,
                top: 40,
              }}
            />
            <View
              className="absolute"
              style={{
                width: 0,
                height: 0,
                backgroundColor: 'transparent',
                borderStyle: 'solid',
                borderLeftWidth: 15,
                borderRightWidth: 15,
                borderBottomWidth: 30,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
                borderBottomColor: patternHighlightColor,
                opacity: 0.5,
                transform: [{ rotate: '180deg' }],
                right: 70,
                top: 60,
              }}
            />
          </>
        )}

        {patternType === 'lines' && (
          <>
            <View
              className="absolute rounded-sm"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.6,
                height: 5,
                width: 90,
                right: 20,
                top: 20,
              }}
            />
            <View
              className="absolute rounded-sm"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.5,
                height: 5,
                width: 70,
                right: 40,
                top: 35,
              }}
            />
            <View
              className="absolute rounded-sm"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.7,
                height: 5,
                width: 80,
                right: 30,
                top: 50,
              }}
            />
            <View
              className="absolute rounded-sm"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.4,
                height: 5,
                width: 60,
                right: 50,
                top: 65,
              }}
            />
            <View
              className="absolute rounded-sm"
              style={{
                backgroundColor: patternHighlightColor,
                opacity: 0.6,
                height: 5,
                width: 90,
                right: 20,
                top: 80,
              }}
            />
          </>
        )}
      </View>

      {/* Content */}
      <View className="h-full justify-center px-8 w-2/3">
        <Text className="text-white text-xl font-bold">{title}</Text>
        <Text className="text-white text-base mt-1 mb-4">{subtitle}</Text>
        <View
          className="bg-white opacity-70"
          style={{
            height: 2,
            width:
              patternType === 'circles'
                ? 95
                : patternType === 'rectangles'
                ? 125
                : patternType === 'triangles'
                ? 135
                : 110,
          }}
        />
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-250)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [userInitial, setUserInitial] = useState('N');

  useEffect(() => {
    const fetchUserInitial = async () => {
      try {
        const username = await AsyncStorage.getItem('username');
        if (username && username.length > 0) {
          setUserInitial(username.charAt(0).toUpperCase());
        }
      } catch (error) {
        console.error('Error fetching username:', error);
      }
    };
    fetchUserInitial();
  }, []);

  const navigateToProfile = () => {
    router.navigate('/(tabs)/profile');
  };

  const navigateToComingSoon = (moduleName: string) => {
    router.push({
      pathname: '/coming-soon',
      params: { moduleName },
    });
  };

  const toggleMenu = () => {
    if (menuVisible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -250,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setMenuVisible(false);
      });
    } else {
      setMenuVisible(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handleMenuOption = async (option: string) => {
    toggleMenu();
    setTimeout(() => {
      switch (option) {
        case 'settings':
          router.push({
            pathname: '/coming-soon',
            params: { moduleName: 'Settings' },
          });
          break;
        case 'help':
          router.push({
            pathname: '/coming-soon',
            params: { moduleName: 'Help & Support' },
          });
          break;
        case 'about':
          router.push({
            pathname: '/coming-soon',
            params: { moduleName: 'About Nuron' },
          });
          break;
        case 'logout':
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
          break;
        default:
          break;
      }
    }, 300);
  };

  interface MenuItemProps {
    icon: string;
    label: string;
    onPress: () => void;
    color?: string;
    danger?: boolean;
  }

  const MenuItem = ({
    icon,
    label,
    onPress,
    color = isDark ? '#FFFFFF' : '#1F2229',
    danger = false,
  }: MenuItemProps) => {
    const [isPressed, setIsPressed] = useState(false);

    return (
      <Pressable
        className="flex-row items-center py-3 px-2 rounded-lg"
        style={isPressed ? { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' } : undefined}
        onPress={onPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
      >
        <Ionicons name={icon as any} size={24} color={danger ? '#E53935' : color} style={{ marginRight: 16 }} />
        <Text
          className={`text-lg ${danger ? 'text-red-600' : isDark ? 'text-white' : 'text-secondary-900'}`}
        >
          {label}
        </Text>
        <View className="flex-1" />
        <Ionicons name="chevron-forward" size={20} color={danger ? '#E53935' : isDark ? '#9BAACE' : '#5D667C'} />
      </Pressable>
    );
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-secondary-900' : 'bg-secondary-50'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View
        className="flex-row items-center px-4 py-3"
        style={[
          { backgroundColor: isDark ? '#1F2229' : '#ffffff' },
          styles.headerShadow,
        ]}
      >
        <TouchableOpacity
          className="p-2 ml-1 rounded-full"
          style={styles.menuButtonHighlight}
          onPress={toggleMenu}
          activeOpacity={0.7}
        >
          <Ionicons name="menu" size={28} color={isDark ? '#FFFFFF' : '#1F2229'} />
        </TouchableOpacity>
        <Text className={`text-2xl font-bold ml-8 ${isDark ? 'text-white' : 'text-secondary-900'}`}>Nuron</Text>
        <View className="flex-1" />
        <TouchableOpacity
          className="h-10 w-10 rounded-full items-center justify-center mr-1"
          style={{ backgroundColor: '#6750A4' }}
          onPress={navigateToProfile}
        >
          <Text className="text-white text-lg font-bold">{userInitial}</Text>
        </TouchableOpacity>
      </View>

      {/* Hamburger Menu Modal */}
      <Modal visible={menuVisible} transparent animationType="none" onRequestClose={toggleMenu}>
        <View className="flex-1">
          {/* Backdrop */}
          <Animated.View className="absolute inset-0 bg-black" style={{ opacity: fadeAnim }}>
            <Pressable className="flex-1" onPress={toggleMenu} />
          </Animated.View>

          {/* Menu content */}
          <Animated.View
            className="absolute top-0 left-0 bottom-0 w-64 p-5 z-10"
            style={[
              { backgroundColor: isDark ? '#1F2229' : '#FFFFFF', transform: [{ translateX: slideAnim }] },
              styles.menuShadow,
            ]}
          >
            <View className="mt-12">
              <View className="flex-row items-center mb-8">
                <View
                  className="h-12 w-12 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: '#6750A4' }}
                >
                  <Text className="text-white text-lg font-bold">{userInitial}</Text>
                </View>
                <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-secondary-900'}`}>Menu</Text>
              </View>

              <MenuItem icon="settings-outline" label="Settings" onPress={() => handleMenuOption('settings')} />
              <MenuItem icon="help-circle-outline" label="Help & Support" onPress={() => handleMenuOption('help')} />
              <MenuItem icon="information-circle-outline" label="About Nuron" onPress={() => handleMenuOption('about')} />

              <View className="my-4 border-t border-gray-300" />

              <MenuItem icon="log-out-outline" label="Logout" onPress={() => handleMenuOption('logout')} danger />
            </View>

            <View className="flex-1" />
            <Text className={`text-xs text-center mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Nuron v2.0.0 | nuron.io
            </Text>
          </Animated.View>
        </View>
      </Modal>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <ModuleCard
          title="Live OOS/OOT"
          subtitle="Image Analysis Module"
          color="#3F51B5"
          patternColor="#5C6BC0"
          patternHighlightColor="#7986CB"
          patternType="circles"
          onPress={() => router.push('/oos-oot')}
        />

        <ModuleCard
          title="Web Search Automation"
          subtitle="Custom Search Module"
          color="#4CAF50"
          patternColor="#66BB6A"
          patternHighlightColor="#A5D6A7"
          patternType="rectangles"
          onPress={() => navigateToComingSoon('Web Search Automation')}
        />

        <ModuleCard
          title="LLM Conversation Center"
          subtitle="AI Chat Exploration Hub"
          color="#FF9800"
          patternColor="#FFA726"
          patternHighlightColor="#FFE0B2"
          patternType="triangles"
          onPress={() => navigateToComingSoon('LLM Conversation Center')}
        />

        <ModuleCard
          title="Audit Trail"
          subtitle="Change Log Tracker"
          color="#607D8B"
          patternColor="#78909C"
          patternHighlightColor="#CFD8DC"
          patternType="lines"
          onPress={() => navigateToComingSoon('Audit Trail')}
        />

        {/* Spacing for bottom navigation */}
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  menuShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  menuButtonHighlight: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
});