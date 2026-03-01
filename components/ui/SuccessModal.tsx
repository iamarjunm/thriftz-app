import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import React from "react";
import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";

interface SuccessModalProps {
    visible: boolean;
    title: string;
    message: string;
    primaryActionLabel: string;
    onPrimaryAction: () => void;
    secondaryActionLabel?: string;
    onSecondaryAction?: () => void;
    isError?: boolean;
}

export function SuccessModal({
    visible,
    title,
    message,
    primaryActionLabel,
    onPrimaryAction,
    secondaryActionLabel,
    onSecondaryAction,
    isError = false,
}: SuccessModalProps) {
    const { colors, theme } = useTheme();
    const isDark = theme === "dark";

    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onPrimaryAction}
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
                            name={isError ? "exclamationmark.bubble.fill" : "checkmark"}
                            size={32}
                            color={isError ? "#EF4444" : "#16A34A"}
                        />
                    </View>

                    {/* Text Content */}
                    <ThemedText style={styles.title}>{title}</ThemedText>
                    <ThemedText
                        style={[styles.message, { color: isDark ? "#9CA3AF" : "#4B5563" }]}
                    >
                        {message}
                    </ThemedText>

                    {/* Actions */}
                    <View style={styles.actionContainer}>
                        <TouchableOpacity
                            style={[
                                styles.primaryButton,
                                { backgroundColor: isError ? "#EF4444" : "#16A34A" },
                            ]}
                            onPress={onPrimaryAction}
                            activeOpacity={0.8}
                        >
                            <ThemedText style={styles.primaryButtonText}>
                                {primaryActionLabel}
                            </ThemedText>
                        </TouchableOpacity>

                        {secondaryActionLabel && onSecondaryAction && (
                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={onSecondaryAction}
                                activeOpacity={0.6}
                            >
                                <ThemedText style={styles.secondaryButtonText}>
                                    {secondaryActionLabel}
                                </ThemedText>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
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
        shadowOffset: {
            width: 0,
            height: 10,
        },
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
    primaryButton: {
        width: "100%",
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: "center",
    },
    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },
    secondaryButton: {
        width: "100%",
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: "center",
    },
    secondaryButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },
});
