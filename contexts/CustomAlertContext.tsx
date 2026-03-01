import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import React, { createContext, useContext, useState } from "react";
import { Modal, Alert as RNAlert, StyleSheet, TouchableOpacity, View } from "react-native";

interface AlertConfig {
    title: string;
    message?: string;
    buttons?: Array<{
        text?: string;
        onPress?: () => void;
        style?: "default" | "cancel" | "destructive";
    }>;
}

interface CustomAlertContextType {
    alert: (title: string, message?: string, buttons?: AlertConfig["buttons"]) => void;
}

const CustomAlertContext = createContext<CustomAlertContextType | undefined>(undefined);

export function CustomAlertProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<AlertConfig | null>(null);
    const { colors, theme } = useTheme();
    const isDark = theme === "dark";

    const customAlert = (title: string, message?: string, buttons?: AlertConfig["buttons"]) => {
        setConfig({ title, message, buttons });
    };

    const closeAlert = () => {
        setConfig(null);
    };

    const isError = config?.title.toLowerCase().includes("error") || config?.title.toLowerCase().includes("fail");

    return (
        <CustomAlertContext.Provider value={{ alert: customAlert }}>
            {children}
            <Modal
                transparent
                visible={!!config}
                animationType="fade"
                onRequestClose={closeAlert}
            >
                <View style={styles.overlay}>
                    <View
                        style={[
                            styles.modalContainer,
                            {
                                backgroundColor: colors.card,
                                borderColor: colors.border,
                            },
                        ]}
                    >
                        {/* Icon Header */}
                        <View
                            style={[
                                styles.iconCircle,
                                {
                                    backgroundColor: isError
                                        ? isDark
                                            ? "rgba(239, 68, 68, 0.2)"
                                            : "rgba(239, 68, 68, 0.1)"
                                        : isDark
                                            ? "rgba(34, 197, 94, 0.2)"
                                            : "#DCFCE7",
                                },
                            ]}
                        >
                            <IconSymbol
                                name={isError ? "exclamationmark.bubble.fill" : "info.circle.fill"}
                                size={32}
                                color={isError ? "#EF4444" : "#16A34A"}
                            />
                        </View>

                        {/* Text Content */}
                        {config?.title && <ThemedText style={styles.title}>{config.title}</ThemedText>}
                        {config?.message && (
                            <ThemedText style={[styles.message, { color: isDark ? "#9CA3AF" : "#4B5563" }]}>
                                {config.message}
                            </ThemedText>
                        )}

                        {/* Actions */}
                        <View style={styles.actionContainer}>
                            {config?.buttons && config.buttons.length > 0 ? (
                                config.buttons.map((btn, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={[
                                            styles.button,
                                            btn.style === "destructive" && { backgroundColor: "#EF4444" },
                                            btn.style === "cancel" && { backgroundColor: isDark ? "#374151" : "#E5E7EB" },
                                            btn.style !== "destructive" && btn.style !== "cancel" && { backgroundColor: "#16A34A" }
                                        ]}
                                        onPress={() => {
                                            if (btn.onPress) {
                                                btn.onPress();
                                            }
                                            closeAlert();
                                        }}
                                        activeOpacity={0.8}
                                    >
                                        <ThemedText style={[
                                            styles.buttonText,
                                            btn.style === "cancel" && { color: isDark ? "#fff" : "#111" }
                                        ]}>
                                            {btn.text || "OK"}
                                        </ThemedText>
                                    </TouchableOpacity>
                                ))
                            ) : (
                                <TouchableOpacity
                                    style={[
                                        styles.button,
                                        { backgroundColor: isError ? "#EF4444" : "#16A34A" },
                                    ]}
                                    onPress={closeAlert}
                                    activeOpacity={0.8}
                                >
                                    <ThemedText style={styles.buttonText}>OK</ThemedText>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>
        </CustomAlertContext.Provider>
    );
}

// Intercept globally by grabbing a hook
export function useCustomAlert() {
    const context = useContext(CustomAlertContext);
    if (!context) return { alert: RNAlert.alert };
    return context;
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    modalContainer: {
        width: "100%",
        maxWidth: 400,
        borderRadius: 24,
        padding: 32,
        alignItems: "center",
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 12,
        textAlign: "center",
    },
    message: {
        fontSize: 16,
        textAlign: "center",
        marginBottom: 32,
        lineHeight: 24,
    },
    actionContainer: {
        width: "100%",
        gap: 12,
    },
    button: {
        width: "100%",
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: "center",
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },
});
