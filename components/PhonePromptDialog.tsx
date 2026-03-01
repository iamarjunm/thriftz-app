import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { updateUserProfile } from '@/lib/sanity';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface PhonePromptDialogProps {
    visible: boolean;
    onDismiss: () => void;
    onSuccess: () => void;
}

export function PhonePromptDialog({ visible, onDismiss, onSuccess }: PhonePromptDialogProps) {
    const { colors } = useTheme();
    const { user } = useAuth();
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleUpdate = async () => {
        if (!phone || phone.trim().length < 10) {
            setError('Please enter a valid phone number');
            return;
        }

        if (!user?.uid) {
            onDismiss();
            return;
        }

        try {
            setLoading(true);
            setError('');

            await updateUserProfile(user.uid, {
                phone: phone.trim()
            });

            onSuccess();
        } catch (err: any) {
            console.error('Failed to update phone number in profile:', err);
            setError('Failed to update. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!visible) return null;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={[styles.dialogContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>

                    <View style={[styles.iconWrapper, { backgroundColor: `${colors.tint}15` }]}>
                        <IconSymbol name="phone.fill" size={32} color={colors.tint} />
                    </View>

                    <Text style={[styles.title, { color: colors.text }]}>Add Your Phone Number</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        Enhance your trading experience! Adding a phone number makes it easier for buyers and sellers to reach you quickly.
                    </Text>

                    <TextInput
                        style={[
                            styles.input,
                            {
                                borderColor: error ? colors.danger : colors.border,
                                backgroundColor: colors.background,
                                color: colors.text
                            }
                        ]}
                        placeholder="e.g. +91 9876543210"
                        placeholderTextColor={colors.textSecondary}
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={(text) => {
                            setPhone(text);
                            if (error) setError('');
                        }}
                        editable={!loading}
                    />

                    {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={[styles.button, styles.laterButton, { backgroundColor: colors.background, borderColor: colors.border }]}
                            onPress={onDismiss}
                            disabled={loading}
                        >
                            <Text style={[styles.buttonText, { color: colors.textSecondary }]}>Do it Later</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.saveButton, { backgroundColor: colors.tint }]}
                            onPress={handleUpdate}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={[styles.buttonText, { color: '#fff' }]}>Update Number</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    dialogContainer: {
        width: '100%',
        maxWidth: 400,
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    iconWrapper: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
        fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
    },
    subtitle: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24,
        fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
    },
    input: {
        width: '100%',
        height: 52,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        marginBottom: 8,
        fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
    },
    errorText: {
        fontSize: 12,
        alignSelf: 'flex-start',
        marginBottom: 16,
        marginLeft: 4,
    },
    buttonContainer: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        marginTop: 16,
    },
    button: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    laterButton: {
        marginRight: 8,
        borderWidth: 1,
    },
    saveButton: {
        marginLeft: 8,
    },
    buttonText: {
        fontSize: 15,
        fontWeight: '600',
        fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
    },
});
