import { useColorScheme as useRNColorScheme } from "react-native";

/**
 * Returns the device's color scheme ('light' or 'dark')
 * This hook detects the system theme preference
 */
export function useColorScheme() {
  return useRNColorScheme() ?? "light";
}
