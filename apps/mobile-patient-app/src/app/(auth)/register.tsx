import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Text, TextInput, Button, Surface, useTheme, IconButton } from 'react-native-paper';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { GradientBackground } from '../../components/GradientBackground';
import apiClient from '../../services/api/client';
import { useAuthStore } from '../../store/authStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();
    const theme = useTheme();
    const setAuth = useAuthStore(state => state.setAuth);

    const validate = (): boolean => {
        if (!name.trim()) { setError('Full name is required'); return false; }
        if (!email.trim()) { setError('Email is required'); return false; }
        if (!EMAIL_REGEX.test(email.trim())) { setError('Please enter a valid email address'); return false; }
        if (!password) { setError('Password is required'); return false; }
        if (password.length < 6) { setError('Password must be at least 6 characters'); return false; }
        if (password !== confirmPassword) { setError('Passwords do not match'); return false; }
        return true;
    };

    const handleRegister = async () => {
        setError('');
        if (!validate()) return;

        setIsLoading(true);
        try {
            const response = await apiClient.post('/api/auth/register', {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                role: 'PATIENT',
            });
            const { user, token } = response.data;
            if (!token || !user) throw new Error('Invalid response from server');
            await setAuth(user, token);
            router.replace('/(tabs)');
        } catch (err: any) {
            if (err?.code === 'NETWORK_ERROR' || err?.code === 'CONNECTION_ERROR') {
                Alert.alert('Connection Error', 'Unable to reach the server. Please check your internet connection.');
            } else if (err?.status === 409 || err?.response?.status === 409) {
                setError('An account with this email already exists.');
            } else {
                setError(err?.message || 'Registration failed. Please try again.');
            }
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
                <ScrollView contentContainerStyle={styles.container} style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                    <IconButton icon="arrow-left" iconColor="white" onPress={() => router.back()} style={styles.backButton} />

                    <View style={styles.header}>
                        <Surface style={styles.iconContainer} elevation={4}>
                            <Text style={{ fontSize: 32 }}>📝</Text>
                        </Surface>
                        <Text variant="headlineSmall" style={styles.title}>Create Account</Text>
                        <Text variant="bodyLarge" style={styles.subText}>Start your wellness journey with AstraVeda Global Care.</Text>
                    </View>

                    <Surface style={styles.formCard} elevation={5}>
                        <TextInput
                            label="Full Name"
                            value={name}
                            onChangeText={(t) => { setName(t); setError(''); }}
                            style={styles.input}
                            mode="outlined"
                            outlineColor={theme.colors.outline}
                            activeOutlineColor={theme.colors.primary}
                            editable={!isLoading}
                            left={<TextInput.Icon icon="account-outline" color={theme.colors.outline} />}
                        />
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
                            right={<TextInput.Icon icon={showPassword ? "eye-off" : "eye"} onPress={() => setShowPassword(!showPassword)} />}
                        />
                        <TextInput
                            label="Confirm Password"
                            value={confirmPassword}
                            onChangeText={(t) => { setConfirmPassword(t); setError(''); }}
                            secureTextEntry={!showConfirm}
                            style={styles.input}
                            mode="outlined"
                            outlineColor={theme.colors.outline}
                            activeOutlineColor={theme.colors.primary}
                            editable={!isLoading}
                            left={<TextInput.Icon icon="lock-check-outline" color={theme.colors.outline} />}
                            right={<TextInput.Icon icon={showConfirm ? "eye-off" : "eye"} onPress={() => setShowConfirm(!showConfirm)} />}
                        />

                        {error ? <Text style={styles.errorText}>{error}</Text> : null}

                        <Button
                            mode="contained"
                            onPress={handleRegister}
                            loading={isLoading}
                            disabled={isLoading}
                            style={styles.registerButton}
                            contentStyle={{ height: 56 }}
                            labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
                            buttonColor={theme.colors.primary}
                        >
                            {isLoading ? 'Creating Account...' : 'Sign Up'}
                        </Button>

                        <View style={styles.dividerContainer}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>or sign up with</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        <View style={styles.socialRow}>
                            <IconButton icon="google" mode="contained" containerColor="#f5f5f5" iconColor="#DB4437" size={28} onPress={() => Alert.alert('Coming Soon', 'Social login will be available soon.')} />
                            <IconButton icon="apple" mode="contained" containerColor="#f5f5f5" iconColor="black" size={28} onPress={() => Alert.alert('Coming Soon', 'Social login will be available soon.')} />
                        </View>
                    </Surface>

                    <View style={styles.footer}>
                        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16 }}>Already have an account?</Text>
                        <Button
                            mode="text"
                            textColor={theme.colors.secondary}
                            labelStyle={{ fontWeight: 'bold', fontSize: 16, textDecorationLine: 'underline' }}
                            onPress={() => router.push('/(auth)/login')}
                        >
                            Login
                        </Button>
                    </View>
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
        marginTop: 64,
    },
    iconContainer: {
        width: 72,
        height: 72,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: 'white',
        borderRadius: 36,
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    title: {
        color: 'white',
        fontWeight: 'bold',
        marginBottom: 8,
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
    registerButton: {
        borderRadius: 16,
        marginTop: 8,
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
        marginTop: 32,
        marginBottom: 24,
    },
});
