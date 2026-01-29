import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type ThemeMode = "light" | "dark" | "auto";

interface ThemeOption {
  mode: ThemeMode;
  label: string;
  icon: string;
  description: string;
}

const themeOptions: ThemeOption[] = [
  {
    mode: "light",
    label: "Light",
    icon: "sun.max.fill",
    description: "Always use light theme",
  },
  {
    mode: "dark",
    label: "Dark",
    icon: "moon.fill",
    description: "Always use dark theme",
  },
  {
    mode: "auto",
    label: "Auto",
    icon: "sparkles",
    description: "Match system setting",
  },
];

export function ThemeSelector() {
  const { themeMode, colors, isDark, setThemeMode } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>Appearance</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Choose how Thriftz looks to you. Select a single theme, or sync with
        your system.
      </Text>

      <View style={styles.optionsContainer}>
        {themeOptions.map((option) => {
          const isSelected = themeMode === option.mode;
          return (
            <TouchableOpacity
              key={option.mode}
              style={[
                styles.option,
                {
                  backgroundColor: colors.card,
                  borderColor: isSelected ? colors.tint : colors.border,
                  borderWidth: isSelected ? 2 : 1,
                },
              ]}
              onPress={() => setThemeMode(option.mode)}
              activeOpacity={0.7}
            >
              <View style={styles.optionHeader}>
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: isSelected
                        ? `${colors.tint}15`
                        : colors.neutral,
                    },
                  ]}
                >
                  <IconSymbol
                    name={option.icon as any}
                    size={24}
                    color={isSelected ? colors.tint : colors.textSecondary}
                  />
                </View>
                {isSelected && (
                  <View
                    style={[styles.checkmark, { backgroundColor: colors.tint }]}
                  >
                    <IconSymbol
                      name="checkmark.circle.fill"
                      size={20}
                      color={isDark ? colors.text : "#FFFFFF"}
                    />
                  </View>
                )}
              </View>
              <Text style={[styles.optionLabel, { color: colors.text }]}>
                {option.label}
              </Text>
              <Text
                style={[
                  styles.optionDescription,
                  { color: colors.textSecondary },
                ]}
              >
                {option.description}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  optionsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  option: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    minHeight: 140,
  },
  optionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  checkmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
});
