import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, Surface, useTheme, IconButton } from 'react-native-paper';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { GradientBackground } from '../../components/GradientBackground';
import apiClient from '../../services/api/client';

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();
    const theme = useTheme();

    const handleReset = async () => {
        setError('');
        if (!email.trim() || !email.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }
        setIsLoading(true);
        try {
            await apiClient.post('/api/auth/forgot-password', {
                email: email.trim().toLowerCase(),
            });
            setIsSubmitted(true);
        } catch (err: any) {
            // Always show success UI to prevent email enumeration
            setIsSubmitted(true);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <GradientBackground>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.container} style={{ flex: 1 }}>
                    <IconButton
                        icon="arrow-left"
                        iconColor="white"
                        onPress={() => router.back()}
                        style={styles.backButton}
                    />

                    <View style={styles.header}>
                        <View style={styles.iconContainer}>
                            <Text style={{ fontSize: 32 }}>🔐</Text>
                        </View>
                        <Text variant="headlineSmall" style={styles.title}>Reset Password</Text>
                        <Text variant="bodyMedium" style={styles.subText}>
                            Enter your email address and we'll send you instructions to reset your password.
                        </Text>
                    </View>

                    <Surface style={styles.formCard} elevation={4}>
                        {!isSubmitted ? (
                            <>
                                <TextInput
                                    label="Email"
                                    value={email}
                                    onChangeText={(t) => { setEmail(t); setError(''); }}
                                    style={styles.input}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    autoComplete="email"
                                    mode="outlined"
                                    outlineColor={theme.colors.outline}
                                    activeOutlineColor={theme.colors.primary}
                                    editable={!isLoading}
                                    left={<TextInput.Icon icon="email-outline" color={theme.colors.outline} />}
                                />
                                {error ? <Text style={styles.errorText}>{error}</Text> : null}
                                <Button
                                    mode="contained"
                                    onPress={handleReset}
                                    loading={isLoading}
                                    disabled={isLoading || !email.trim()}
                                    style={styles.button}
                                    contentStyle={{ height: 56 }}
                                    labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
                                    buttonColor={theme.colors.primary}
                                >
                                    {isLoading ? 'Sending...' : 'Send Instructions'}
                                </Button>
                            </>
                        ) : (
                            <View style={styles.successContainer}>
                                <View style={styles.successIcon}>
                                    <IconButton icon="check" iconColor="white" size={32} />
                                </View>
                                <Text variant="titleMedium" style={{ fontWeight: 'bold', marginBottom: 8, textAlign: 'center' }}>Check your email</Text>
                                <Text variant="bodyMedium" style={{ textAlign: 'center', color: '#666', marginBottom: 24 }}>
                                    We have sent password recovery instructions to your email.
                                </Text>
                                <Button mode="outlined" onPress={() => router.replace('/(auth)/login')} style={{ width: '100%' }}>
                                    Back to Login
                                </Button>
                            </View>
                        )}
                    </Surface>
                </ScrollView>
            </KeyboardAvoidingView>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 24,
        justifyContent: 'center',
    },
    backButton: {
        position: 'absolute',
        top: 48,
        left: 16,
        zIndex: 1,
    },
    header: {
        marginBottom: 32,
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    title: {
        color: 'white',
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subText: {
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
        lineHeight: 22,
    },
    formCard: {
        borderRadius: 32,
        padding: 24,
        paddingTop: 32,
        backgroundColor: 'white',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
    },
    input: {
        marginBottom: 16,
        backgroundColor: '#FAFAFA',
    },
    errorText: {
        color: '#B00020',
        fontSize: 13,
        marginBottom: 12,
        marginLeft: 4,
    },
    button: {
        borderRadius: 16,
        elevation: 4,
    },
    successContainer: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    successIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#4CAF50',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    }
});
