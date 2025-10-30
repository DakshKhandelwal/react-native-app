// import React, { createContext, useContext, useState, useEffect } from 'react';
// import { useColorScheme } from 'react-native';

// type ThemeType = 'light' | 'dark';

// interface ThemeContextType {
//   theme: ThemeType;
//   toggleTheme: () => void;
// }

// const ThemeContext = createContext<ThemeContextType>({
//   theme: 'light',
//   toggleTheme: () => {},
// });

// export const useTheme = () => useContext(ThemeContext);

// export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const colorScheme = useColorScheme();
//   const [theme, setTheme] = useState<ThemeType>(colorScheme as ThemeType || 'light');

//   // Update theme when system theme changes
//   useEffect(() => {
//     if (colorScheme) {
//       setTheme(colorScheme as ThemeType);
//     }
//   }, [colorScheme]);

//   const toggleTheme = () => {
//     setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
//   };

//   return (
//     <ThemeContext.Provider value={{ theme, toggleTheme }}>
//       {children}
//     </ThemeContext.Provider>
//   );
// }; 

import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    // Load theme from AsyncStorage on mount
    const loadTheme = async () => {
      const storedTheme = await AsyncStorage.getItem("user_theme");
      if (storedTheme === "dark" || storedTheme === "light") {
        setTheme(storedTheme);
      }
    };
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    await AsyncStorage.setItem("user_theme", newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);