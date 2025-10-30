import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../context/theme/themeContext";
import ApiConfig from "../constants/api";

const DEFAULT_TENANT = "2";

export default function LoginScreen() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(true);

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const userToken = await AsyncStorage.getItem("userToken");
        if (userToken) {
          router.replace("/(tabs)");
        }
      } catch (error) {
        console.error("Error checking login status:", error);
      }
    };
    checkLoginStatus();
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Error", "Please enter both username and password");
      return;
    }

    setIsLoading(true);

    try {
      const loginUrl = `${ApiConfig.loginModuleUrl}${ApiConfig.endpoints.login}`;
      const response = await fetch(loginUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          tenant: DEFAULT_TENANT,
        }),
      });

      const data = await response.json();

      if (data.success === 1 && data.token) {
        await AsyncStorage.setItem("userToken", data.token);
        await AsyncStorage.setItem("userId", data.id.toString());
        await AsyncStorage.setItem("username", username);
        await AsyncStorage.setItem("global_tenant_id", data.global_tenant_id);
        await AsyncStorage.setItem("tenant_name", data.tenant_name);
        await AsyncStorage.setItem("email", data.email);
        await AsyncStorage.setItem("role_id", data.role_id);
        await AsyncStorage.setItem("company_logo", data.company_logo || "");
        router.replace("/(tabs)");
      } else {
        Alert.alert("Login Failed", "Invalid credentials. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert(
        "Connection Error",
        "Could not connect to the server. Please check your internet connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSecureTextEntry = () => setSecureTextEntry(!secureTextEntry);

  return (
    <SafeAreaView
      className={`flex-1 ${isDark ? "bg-secondary-900" : "bg-gray-50"}`}
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="items-center p-6">
            {/* Logo */}
            <Image
              source={require("../../assets/images/logo_big.svg")}
              style={styles.logo}
              contentFit="contain"
            />

            {/* Username Field */}
            <View className="w-full mb-4">
              <Text
                className={`mb-2 font-medium ${
                  isDark ? "text-gray-300" : "text-secondary-700"
                }`}
              >
                Username
              </Text>
              <TextInput
                className={`w-full rounded-lg p-4 border ${
                  isDark
                    ? "bg-secondary-800 border-secondary-700 text-white"
                    : "bg-white border-gray-300 text-secondary-900"
                }`}
                placeholder="Enter your username"
                placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            {/* Password Field */}
            <View className="w-full mb-6">
              <Text
                className={`mb-2 font-medium ${
                  isDark ? "text-gray-300" : "text-secondary-700"
                }`}
              >
                Password
              </Text>
              <View className="relative w-full">
                <TextInput
                  className={`w-full rounded-lg p-4 pr-12 border ${
                    isDark
                      ? "bg-secondary-800 border-secondary-700 text-white"
                      : "bg-white border-gray-300 text-secondary-900"
                  }`}
                  placeholder="Enter your password"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={secureTextEntry}
                />
                <TouchableOpacity
                  className="absolute right-4 top-4"
                  onPress={toggleSecureTextEntry}
                >
                  <Ionicons
                    name={secureTextEntry ? "eye-outline" : "eye-off-outline"}
                    size={24}
                    color={isDark ? "#D1D5DB" : "#6B7280"}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              className={`w-full rounded-lg p-4 items-center ${
                isDark ? "bg-primary-600" : "bg-primary-500"
              } ${isLoading ? "opacity-70" : ""}`}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-base">Login</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logo: {
    marginTop: -60,
    width: 240,
    height: 80,
    marginBottom: 40,
  },
});
