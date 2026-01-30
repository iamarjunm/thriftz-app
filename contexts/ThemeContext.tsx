import { Colors } from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useColorScheme } from "react-native";

type ThemeMode = "light" | "dark" | "auto";
type ColorScheme = "light" | "dark";

interface ThemeContextType {
  theme: ColorScheme;
  themeMode: ThemeMode;
  colors: typeof Colors.light;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = "@thriftz_theme_mode";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);

  // Determine the actual theme based on mode and system preference
  const theme: ColorScheme =
    themeMode === "auto" ? systemColorScheme || "light" : themeMode;

  const colors = Colors[theme];

  // Load saved theme preference on mount
  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (
        savedMode &&
        (savedMode === "light" || savedMode === "dark" || savedMode === "auto")
      ) {
        setThemeModeState(savedMode as ThemeMode);
      }
    } catch (error) {
      console.error("Failed to load theme preference:", error);
    } finally {
      setMounted(true);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      setThemeModeState(mode);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.error("Failed to save theme preference:", error);
    }
  };

  const toggleTheme = () => {
    const newMode = theme === "light" ? "dark" : "light";
    setThemeMode(newMode);
  };

  if (!mounted) {
    // Return a basic provider while loading
    return (
      <ThemeContext.Provider
        value={{
          theme: "light",
          themeMode: "light",
          colors: Colors.light,
          isDark: false,
          setThemeMode: () => {},
          toggleTheme: () => {},
        }}
      >
        {children}
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        colors,
        isDark: theme === "dark",
        setThemeMode,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
