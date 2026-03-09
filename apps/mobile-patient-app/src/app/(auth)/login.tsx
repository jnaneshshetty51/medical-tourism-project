import { View, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Text, TextInput, Button, Surface, useTheme, IconButton } from 'react-native-paper';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { GradientBackground } from '../../components/GradientBackground';
import apiClient from '../../services/api/client';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const theme = useTheme();
    const setAuth = useAuthStore(state => state.setAuth);
    const router = useRouter();

    const validate = (): boolean => {
        if (!email.trim()) { setError('Email is required'); return false; }
        if (!EMAIL_REGEX.test(email.trim())) { setError('Please enter a valid email address'); return false; }
        if (!password) { setError('Password is required'); return false; }
        if (password.length < 6) { setError('Password must be at least 6 characters'); return false; }
        return true;
    };

    const handleLogin = async () => {
        setError('');
        if (!validate()) return;

        setIsLoading(true);
        try {
            const response = await apiClient.post('/api/auth/login', {
                email: email.trim().toLowerCase(),
                password,
            });
            const { user, token } = response.data;
            if (!token || !user) throw new Error('Invalid response from server');
            await setAuth(user, token);
            router.replace('/(tabs)');
        } catch (err: any) {
            if (err?.code === 'NETWORK_ERROR' || err?.code === 'CONNECTION_ERROR' || err?.code === 'TIMEOUT_ERROR') {
                Alert.alert('Connection Error', 'Unable to reach the server. Please check your internet connection and try again.');
            } else if (err?.status === 401 || err?.response?.status === 401) {
                setError('Invalid email or password. Please try again.');
            } else {
                setError(err?.message || 'Login failed. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <GradientBackground>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <View style={styles.header}>
                    {/* Brand Logo */}
                    <Surface style={styles.logoContainer} elevation={4}>
                        <Text style={{ fontSize: 40 }}>🏥</Text>
                    </Surface>
                    <Text variant="headlineMedium" style={styles.brandTitle}>AstraVeda Global Care</Text>
                    <Text variant="bodyLarge" style={styles.subText}>Your Health, Our Priority.</Text>
                </View>

                <Surface style={styles.formCard} elevation={5}>
                    <Text variant="titleLarge" style={styles.formTitle}>Welcome Back</Text>

                    <TextInput
                        label="Email Address"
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
                    <TextInput
                        label="Password"
                        value={password}
                        onChangeText={(t) => { setPassword(t); setError(''); }}
                        secureTextEntry={!showPassword}
                        style={styles.input}
                        mode="outlined"
                        outlineColor={theme.colors.outline}
                        activeOutlineColor={theme.colors.primary}
                        editable={!isLoading}
                        left={<TextInput.Icon icon="lock-outline" color={theme.colors.outline} />}
                        right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} onPress={() => setShowPassword(!showPassword)} />}
                    />

                    {error ? (
                        <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <View style={styles.forgotPasswordContainer}>
                        <Button
                            mode="text"
                            compact
                            onPress={() => router.push('/(auth)/forgot-password')}
                            textColor={theme.colors.primary}
                        >
                            Forgot Password?
                        </Button>
                    </View>

                    <Button
                        mode="contained"
                        onPress={handleLogin}
                        loading={isLoading}
                        disabled={isLoading}
                        style={styles.loginButton}
                        contentStyle={{ height: 56 }}
                        labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
                        buttonColor={theme.colors.primary}
                    >
                        {isLoading ? 'Signing in...' : 'Login'}
                    </Button>

                    <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.socialRow}>
                        <IconButton icon="google" mode="contained" containerColor="#f5f5f5" iconColor="#DB4437" size={28} onPress={() => Alert.alert('Coming Soon', 'Social login will be available soon.')} />
                        <IconButton icon="apple" mode="contained" containerColor="#f5f5f5" iconColor="black" size={28} onPress={() => Alert.alert('Coming Soon', 'Social login will be available soon.')} />
                        <IconButton icon="facebook" mode="contained" containerColor="#f5f5f5" iconColor="#4267B2" size={28} onPress={() => Alert.alert('Coming Soon', 'Social login will be available soon.')} />
                    </View>
                </Surface>

                <View style={styles.footer}>
                    <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16 }}>New to AstraVeda Global Care?</Text>
                    <Button
                        mode="text"
                        textColor={theme.colors.secondary}
                        labelStyle={{ fontWeight: 'bold', fontSize: 16, textDecorationLine: 'underline' }}
                        onPress={() => router.push('/(auth)/register')}
                    >
                        Sign Up
                    </Button>
                </View>
            </KeyboardAvoidingView>
        </GradientBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        width: 88,
        height: 88,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: 'white',
        borderRadius: 44,
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    brandTitle: {
        color: 'white',
        fontWeight: 'bold',
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    subText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 16,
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
    formTitle: {
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 24,
        textAlign: 'center',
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
    forgotPasswordContainer: {
        alignItems: 'flex-end',
        marginBottom: 24,
    },
    loginButton: {
        borderRadius: 16,
        marginBottom: 24,
        elevation: 4,
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E0E0E0',
    },
    dividerText: {
        marginHorizontal: 16,
        color: '#999',
        fontSize: 12,
    },
    socialRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 16,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 40,
    },
});
