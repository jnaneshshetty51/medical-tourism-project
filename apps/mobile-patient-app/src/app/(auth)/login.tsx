import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, Button, Surface, useTheme, IconButton } from 'react-native-paper';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { GradientBackground } from '../../components/GradientBackground';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const theme = useTheme();
    const setAuth = useAuthStore(state => state.setAuth);
    const router = useRouter();

    const handleLogin = async () => {
        // Fake login
        await setAuth({ email, name: 'Patient' }, 'fake-jwt-token');
        router.replace('/(tabs)');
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
                    <Text variant="headlineMedium" style={styles.brandTitle}>Hospenz Patient Care</Text>
                    <Text variant="bodyLarge" style={styles.subText}>Your Health, Our Priority.</Text>
                </View>

                <Surface style={styles.formCard} elevation={5}>
                    <Text variant="titleLarge" style={styles.formTitle}>Welcome Back</Text>

                    <TextInput
                        label="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        style={styles.input}
                        autoCapitalize="none"
                        mode="outlined"
                        outlineColor={theme.colors.outline}
                        activeOutlineColor={theme.colors.primary}
                        left={<TextInput.Icon icon="email-outline" color={theme.colors.outline} />}
                    />
                    <TextInput
                        label="Password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        style={styles.input}
                        mode="outlined"
                        outlineColor={theme.colors.outline}
                        activeOutlineColor={theme.colors.primary}
                        left={<TextInput.Icon icon="lock-outline" color={theme.colors.outline} />}
                        right={<TextInput.Icon icon={showPassword ? "eye-off" : "eye"} onPress={() => setShowPassword(!showPassword)} />}
                    />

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
                        style={styles.loginButton}
                        contentStyle={{ height: 56 }}
                        labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
                        buttonColor={theme.colors.primary}
                    >
                        Login
                    </Button>

                    <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.socialRow}>
                        <IconButton icon="google" mode="contained" containerColor="#f5f5f5" iconColor="#DB4437" size={28} onPress={() => { }} />
                        <IconButton icon="apple" mode="contained" containerColor="#f5f5f5" iconColor="black" size={28} onPress={() => { }} />
                        <IconButton icon="facebook" mode="contained" containerColor="#f5f5f5" iconColor="#4267B2" size={28} onPress={() => { }} />
                    </View>
                </Surface>

                <View style={styles.footer}>
                    <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16 }}>New to Hospenz?</Text>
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
