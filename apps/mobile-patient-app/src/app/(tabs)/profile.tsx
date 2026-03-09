import { View, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Text, Surface, Avatar, Button, TextInput, useTheme, Divider, List, Switch, ActivityIndicator } from 'react-native-paper';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../services/api/client';
import { useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

interface Profile {
    id: string;
    name: string;
    email: string;
    phone?: string;
    country?: string;
    city?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
    preferredLanguage?: string;
}

export default function ProfileScreen() {
    const theme = useTheme();
    const router = useRouter();
    const queryClient = useQueryClient();
    const { clearAuth, user: authUser } = useAuthStore();

    const [editing, setEditing] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [form, setForm] = useState<Partial<Profile>>({});
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [showPass, setShowPass] = useState(false);

    const { data: profile, isLoading, error: profileError, refetch: refetchProfile } = useQuery<Profile>({
        queryKey: ['profile'],
        queryFn: async () => {
            const res = await apiClient.get<{ user: Profile }>('/api/patient/profile');
            return res.data.user;
        },
    });

    useEffect(() => {
        if (profile) {
            setForm({
                name: profile.name,
                phone: profile.phone ?? '',
                country: profile.country ?? '',
                city: profile.city ?? '',
                emergencyContact: profile.emergencyContact ?? '',
                emergencyPhone: profile.emergencyPhone ?? '',
            });
        }
    }, [profile]);

    const updateMutation = useMutation({
        mutationFn: async (payload: Partial<Profile>) => {
            const res = await apiClient.patch('/api/patient/profile', payload);
            return res.data.user;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profile'] });
            setEditing(false);
            Alert.alert('Success', 'Profile updated successfully.');
        },
        onError: () => Alert.alert('Error', 'Failed to update profile.'),
    });

    const passwordMutation = useMutation({
        mutationFn: async () => {
            await apiClient.patch('/api/patient/profile', { password: newPassword });
        },
        onSuccess: () => {
            setChangingPassword(false);
            setNewPassword('');
            setConfirmNewPassword('');
            Alert.alert('Success', 'Password changed successfully.');
        },
        onError: () => Alert.alert('Error', 'Failed to change password.'),
    });

    const handleSave = () => {
        if (!form.name?.trim()) {
            Alert.alert('Validation', 'Name cannot be empty.');
            return;
        }
        updateMutation.mutate(form);
    };

    const handleChangePassword = () => {
        if (newPassword.length < 6) {
            Alert.alert('Validation', 'Password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmNewPassword) {
            Alert.alert('Validation', 'Passwords do not match.');
            return;
        }
        Alert.alert(
            'Confirm',
            'Change your password?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Yes, Change', onPress: () => passwordMutation.mutate() },
            ]
        );
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await clearAuth();
                    router.replace('/(auth)/login');
                },
            },
        ]);
    };

    const displayName = profile?.name || authUser?.name || 'Patient';
    const initials = displayName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

    if (isLoading) {
        return (
            <ScreenWrapper>
                <ActivityIndicator style={{ flex: 1 }} />
            </ScreenWrapper>
        );
    }

    if (profileError) {
        return (
            <ScreenWrapper>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <Text style={{ color: '#666', marginBottom: 16, textAlign: 'center' }}>Failed to load profile</Text>
                    <TouchableOpacity onPress={() => refetchProfile()} style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </ScreenWrapper>
        );
    }

    return (
        <ScreenWrapper style={{ padding: 0 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
                {/* Header */}
                <Surface style={styles.headerContainer} elevation={4}>
                    <LinearGradient
                        colors={[theme.colors.primary, '#002E1A']}
                        style={styles.headerGradient}
                    >
                        <View style={styles.avatarRow}>
                            <Avatar.Text
                                size={80}
                                label={initials}
                                style={{ backgroundColor: theme.colors.secondary }}
                                labelStyle={{ fontSize: 28, fontWeight: 'bold', color: '#1a1a1a' }}
                            />
                            <View style={{ marginLeft: 20, flex: 1 }}>
                                <Text variant="headlineSmall" style={{ color: 'white', fontWeight: 'bold' }}>{displayName}</Text>
                                <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
                                    {profile?.email || authUser?.email}
                                </Text>
                                {profile?.city && profile?.country && (
                                    <Text variant="bodySmall" style={{ color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
                                        {profile.city}, {profile.country}
                                    </Text>
                                )}
                            </View>
                        </View>
                        <View style={styles.headerActions}>
                            <Button
                                mode="contained"
                                compact
                                onPress={() => router.push('/(tabs)/notifications')}
                                icon="bell-outline"
                                style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12 }}
                                labelStyle={{ color: 'white', fontSize: 12 }}
                            >
                                Notifications
                            </Button>
                        </View>
                    </LinearGradient>
                </Surface>

                <View style={styles.content}>
                    {/* Personal Info */}
                    <Surface style={styles.card} elevation={1}>
                        <View style={styles.cardHeader}>
                            <Text variant="titleMedium" style={styles.cardTitle}>Personal Information</Text>
                            <Button
                                mode="text"
                                compact
                                onPress={() => setEditing(!editing)}
                                textColor={theme.colors.primary}
                            >
                                {editing ? 'Cancel' : 'Edit'}
                            </Button>
                        </View>
                        <Divider />
                        <View style={styles.cardContent}>
                            {editing ? (
                                <>
                                    <TextInput
                                        label="Full Name"
                                        value={form.name ?? ''}
                                        onChangeText={(t) => setForm({ ...form, name: t })}
                                        mode="outlined"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="account-outline" />}
                                    />
                                    <TextInput
                                        label="Phone"
                                        value={form.phone ?? ''}
                                        onChangeText={(t) => setForm({ ...form, phone: t })}
                                        mode="outlined"
                                        keyboardType="phone-pad"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="phone-outline" />}
                                    />
                                    <TextInput
                                        label="Country"
                                        value={form.country ?? ''}
                                        onChangeText={(t) => setForm({ ...form, country: t })}
                                        mode="outlined"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="earth" />}
                                    />
                                    <TextInput
                                        label="City"
                                        value={form.city ?? ''}
                                        onChangeText={(t) => setForm({ ...form, city: t })}
                                        mode="outlined"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="city" />}
                                    />
                                    <Text variant="labelLarge" style={styles.sectionSubtitle}>Emergency Contact</Text>
                                    <TextInput
                                        label="Emergency Contact Name"
                                        value={form.emergencyContact ?? ''}
                                        onChangeText={(t) => setForm({ ...form, emergencyContact: t })}
                                        mode="outlined"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="account-heart-outline" />}
                                    />
                                    <TextInput
                                        label="Emergency Phone"
                                        value={form.emergencyPhone ?? ''}
                                        onChangeText={(t) => setForm({ ...form, emergencyPhone: t })}
                                        mode="outlined"
                                        keyboardType="phone-pad"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="phone-alert-outline" />}
                                    />
                                    <Button
                                        mode="contained"
                                        onPress={handleSave}
                                        loading={updateMutation.isPending}
                                        disabled={updateMutation.isPending}
                                        style={styles.saveButton}
                                        buttonColor={theme.colors.primary}
                                    >
                                        Save Changes
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <InfoRow icon="email-outline" label="Email" value={profile?.email || '—'} />
                                    <InfoRow icon="phone-outline" label="Phone" value={profile?.phone || 'Not set'} />
                                    <InfoRow icon="earth" label="Country" value={profile?.country || 'Not set'} />
                                    <InfoRow icon="city" label="City" value={profile?.city || 'Not set'} />
                                    <InfoRow icon="account-heart-outline" label="Emergency Contact" value={profile?.emergencyContact || 'Not set'} />
                                    <InfoRow icon="phone-alert-outline" label="Emergency Phone" value={profile?.emergencyPhone || 'Not set'} />
                                </>
                            )}
                        </View>
                    </Surface>

                    {/* Security */}
                    <Surface style={styles.card} elevation={1}>
                        <View style={styles.cardHeader}>
                            <Text variant="titleMedium" style={styles.cardTitle}>Security</Text>
                        </View>
                        <Divider />
                        <View style={styles.cardContent}>
                            <List.Item
                                title="Change Password"
                                description="Update your login password"
                                left={(props) => <List.Icon {...props} icon="lock-outline" color={theme.colors.primary} />}
                                right={(props) => <List.Icon {...props} icon={changingPassword ? 'chevron-up' : 'chevron-down'} />}
                                onPress={() => setChangingPassword(!changingPassword)}
                                style={{ paddingHorizontal: 0 }}
                            />
                            {changingPassword && (
                                <View style={{ paddingTop: 8 }}>
                                    <TextInput
                                        label="New Password"
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        secureTextEntry={!showPass}
                                        mode="outlined"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="lock-outline" />}
                                        right={<TextInput.Icon icon={showPass ? 'eye-off' : 'eye'} onPress={() => setShowPass(!showPass)} />}
                                    />
                                    <TextInput
                                        label="Confirm New Password"
                                        value={confirmNewPassword}
                                        onChangeText={setConfirmNewPassword}
                                        secureTextEntry={!showPass}
                                        mode="outlined"
                                        style={styles.input}
                                        left={<TextInput.Icon icon="lock-check-outline" />}
                                    />
                                    <Button
                                        mode="contained"
                                        onPress={handleChangePassword}
                                        loading={passwordMutation.isPending}
                                        disabled={passwordMutation.isPending || !newPassword}
                                        style={styles.saveButton}
                                        buttonColor={theme.colors.primary}
                                    >
                                        Update Password
                                    </Button>
                                </View>
                            )}
                        </View>
                    </Surface>

                    {/* Account Actions */}
                    <Surface style={[styles.card, { marginBottom: 0 }]} elevation={1}>
                        <View style={styles.cardContent}>
                            <Button
                                mode="outlined"
                                onPress={handleLogout}
                                icon="logout"
                                textColor={theme.colors.error}
                                style={{ borderColor: theme.colors.error, borderRadius: 12 }}
                                contentStyle={{ height: 48 }}
                            >
                                Logout
                            </Button>
                        </View>
                    </Surface>
                </View>
            </ScrollView>
        </ScreenWrapper>
    );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
    return (
        <List.Item
            title={value}
            description={label}
            left={(props) => <List.Icon {...props} icon={icon} />}
            style={{ paddingHorizontal: 0, paddingVertical: 4 }}
            titleStyle={{ fontWeight: '600' }}
            descriptionStyle={{ fontSize: 12 }}
        />
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        overflow: 'hidden',
        backgroundColor: 'white',
    },
    headerGradient: {
        padding: 24,
        paddingTop: 48,
        paddingBottom: 32,
    },
    avatarRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerActions: {
        marginTop: 20,
        flexDirection: 'row',
        gap: 12,
    },
    content: {
        padding: 16,
        paddingTop: 24,
        gap: 16,
    },
    card: {
        borderRadius: 20,
        backgroundColor: 'white',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    cardTitle: {
        fontWeight: '700',
        color: '#1a1a1a',
    },
    cardContent: {
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    sectionSubtitle: {
        color: '#666',
        marginTop: 8,
        marginBottom: 4,
    },
    input: {
        marginBottom: 12,
        backgroundColor: '#FAFAFA',
    },
    saveButton: {
        borderRadius: 12,
        marginTop: 4,
        marginBottom: 8,
    },
});
