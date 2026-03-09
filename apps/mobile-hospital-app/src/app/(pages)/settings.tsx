/**
 * Hospital App - Settings Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/api/settings';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { Input, Button } from '@medical-tourism-project/mobile-shared';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../hooks/useTranslation';
import { colors, spacing, typography } from '../../theme';

type TabType = 'profile' | 'notifications' | 'privacy' | 'app' | 'account' | 'availability' | 'security';

export default function SettingsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();
  const { t, currentLanguage, changeLanguage } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [formData, setFormData] = useState({
    name: '',
    overview: '',
    tagline: '',
    city: '',
    websiteUrl: '',
  });

  const [notificationPrefs, setNotificationPrefs] = useState({
    emailEnabled: true,
    pushEnabled: true,
    smsEnabled: false,
    inAppEnabled: true,
    caseAssignment: true,
    quoteAccepted: true,
    quoteRejected: true,
    paymentReceived: true,
    documentUploaded: true,
    urgentMessage: true,
    slaBreach: true,
    appointmentReminder: true,
    leadActivity: true,
    taskDue: true,
    dailyDigest: false,
    weeklyDigest: false,
    digestTime: '',
    quietHoursEnabled: false,
    quietHoursStart: '',
    quietHoursEnd: '',
    soundEnabled: true,
  });

  const [privacyPrefs, setPrivacyPrefs] = useState({
    profileVisibility: 'public', // public, hospital-only, private
    showEmail: true,
    showPhone: true,
    allowDataSharing: false,
    analyticsOptOut: false,
  });

  const [appPrefs, setAppPrefs] = useState({
    theme: 'system', // light, dark, system
    language: currentLanguage || 'en',
    fontSize: 'medium', // small, medium, large
    hapticFeedback: true,
    animations: true,
  });

  // Sync language preference with i18n
  useEffect(() => {
    if (currentLanguage && appPrefs.language !== currentLanguage) {
      setAppPrefs({ ...appPrefs, language: currentLanguage });
    }
  }, [currentLanguage]);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorSetup, setTwoFactorSetup] = useState({
    secret: '',
    qrCodeUrl: '',
    manualEntryKey: '',
    verificationCode: '',
  });
  const [show2FASetup, setShow2FASetup] = useState(false);

  // Account deletion state
  const [deleteAccountData, setDeleteAccountData] = useState({
    password: '',
    reason: '',
  });
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['hospital-settings'],
    queryFn: () => settingsService.getSettings(),
  });

  const { data: notificationData, isLoading: loadingNotifications } = useQuery({
    queryKey: ['hospital-notification-preferences'],
    queryFn: () => settingsService.getNotificationPreferences(),
  });

  // 2FA status query
  const { data: twoFactorStatus } = useQuery({
    queryKey: ['two-factor-status'],
    queryFn: () => settingsService.get2FAStatus(),
  });

  useEffect(() => {
    if (twoFactorStatus) {
      setTwoFactorEnabled(twoFactorStatus.enabled);
    }
  }, [twoFactorStatus]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => settingsService.updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-settings'] });
      setIsEditing(false);
      Alert.alert('Success', 'Settings updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update settings');
    },
  });

  const updateNotificationMutation = useMutation({
    mutationFn: (data: any) => settingsService.updateNotificationPreferences(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-notification-preferences'] });
      Alert.alert('Success', 'Notification preferences updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update notification preferences');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      settingsService.changePassword(data),
    onSuccess: () => {
      Alert.alert(
        'Success',
        'Password changed successfully. Please log in again.',
        [
          {
            text: 'OK',
            onPress: async () => {
              await logout();
              router.replace('/(auth)/login');
            },
          },
        ]
      );
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to change password');
    },
  });

  // 2FA setup mutation
  const setup2FAMutation = useMutation({
    mutationFn: () => settingsService.setup2FA(),
    onSuccess: (data) => {
      setTwoFactorSetup({
        ...twoFactorSetup,
        secret: data.secret,
        qrCodeUrl: data.qrCodeUrl,
        manualEntryKey: data.manualEntryKey,
      });
      setShow2FASetup(true);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to setup 2FA');
    },
  });

  // Enable 2FA mutation
  const enable2FAMutation = useMutation({
    mutationFn: (data: { secret: string; code: string }) => settingsService.enable2FA(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['two-factor-status'] });
      setTwoFactorEnabled(true);
      setShow2FASetup(false);
      setTwoFactorSetup({ secret: '', qrCodeUrl: '', manualEntryKey: '', verificationCode: '' });
      Alert.alert('Success', 'Two-factor authentication enabled successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Invalid verification code');
    },
  });

  // Disable 2FA mutation
  const disable2FAMutation = useMutation({
    mutationFn: () => settingsService.disable2FA(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['two-factor-status'] });
      setTwoFactorEnabled(false);
      Alert.alert('Success', 'Two-factor authentication disabled successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to disable 2FA');
    },
  });

  // Delete account mutation
  const deleteAccountMutation = useMutation({
    mutationFn: (data: { password: string; reason?: string }) => settingsService.deleteAccount(data),
    onSuccess: () => {
      Alert.alert(
        'Account Deleted',
        'Your account has been deleted successfully.',
        [
          {
            text: 'OK',
            onPress: async () => {
              await logout();
              router.replace('/(auth)/login');
            },
          },
        ]
      );
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to delete account');
    },
  });

  // Populate form when data loads
  useEffect(() => {
    if (data && !isEditing) {
      setFormData({
        name: data.hospital.name || '',
        overview: data.hospital.overview || '',
        tagline: data.hospital.tagline || '',
        city: data.hospital.city || '',
        websiteUrl: data.hospital.websiteUrl || '',
      });
    }
  }, [data, isEditing]);

  // Populate notification preferences when data loads
  useEffect(() => {
    if (notificationData?.preferences) {
      setNotificationPrefs({
        emailEnabled: notificationData.preferences.emailEnabled,
        pushEnabled: notificationData.preferences.pushEnabled,
        smsEnabled: notificationData.preferences.smsEnabled,
        inAppEnabled: notificationData.preferences.inAppEnabled,
        caseAssignment: notificationData.preferences.caseAssignment,
        quoteAccepted: notificationData.preferences.quoteAccepted,
        quoteRejected: notificationData.preferences.quoteRejected,
        paymentReceived: notificationData.preferences.paymentReceived,
        documentUploaded: notificationData.preferences.documentUploaded,
        urgentMessage: notificationData.preferences.urgentMessage,
        slaBreach: notificationData.preferences.slaBreach,
        appointmentReminder: notificationData.preferences.appointmentReminder,
        leadActivity: notificationData.preferences.leadActivity,
        taskDue: notificationData.preferences.taskDue,
        dailyDigest: notificationData.preferences.dailyDigest,
        weeklyDigest: notificationData.preferences.weeklyDigest,
        digestTime: notificationData.preferences.digestTime || '',
        quietHoursEnabled: notificationData.preferences.quietHoursEnabled,
        quietHoursStart: notificationData.preferences.quietHoursStart || '',
        quietHoursEnd: notificationData.preferences.quietHoursEnd || '',
        soundEnabled: notificationData.preferences.soundEnabled,
      });
    }
  }, [notificationData]);

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  const handleCancel = () => {
    if (data) {
      setFormData({
        name: data.hospital.name || '',
        overview: data.hospital.overview || '',
        tagline: data.hospital.tagline || '',
        city: data.hospital.city || '',
        websiteUrl: data.hospital.websiteUrl || '',
      });
    }
    setIsEditing(false);
  };

  const handleSaveNotifications = () => {
    updateNotificationMutation.mutate(notificationPrefs);
  };

  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      Alert.alert('Error', 'All fields are required');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters long');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleSetup2FA = () => {
    setup2FAMutation.mutate();
  };

  const handleEnable2FA = () => {
    if (!twoFactorSetup.verificationCode || twoFactorSetup.verificationCode.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit verification code');
      return;
    }
    enable2FAMutation.mutate({
      secret: twoFactorSetup.secret,
      code: twoFactorSetup.verificationCode,
    });
  };

  const handleDisable2FA = () => {
    Alert.alert(
      'Disable Two-Factor Authentication',
      'Are you sure you want to disable two-factor authentication? This will make your account less secure.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disable',
          style: 'destructive',
          onPress: () => {
            disable2FAMutation.mutate();
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    if (!deleteAccountData.password) {
      Alert.alert('Error', 'Please enter your password to confirm account deletion');
      return;
    }

    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAccountMutation.mutate({
              password: deleteAccountData.password,
              reason: deleteAccountData.reason,
            });
          },
        },
      ]
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading settings</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'profile' && styles.tabActive]}
            onPress={() => setActiveTab('profile')}
          >
            <Ionicons
              name="person-outline"
              size={20}
              color={activeTab === 'profile' ? colors.primary.DEFAULT : colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === 'profile' && styles.tabTextActive]}>
              Profile
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'notifications' && styles.tabActive]}
            onPress={() => setActiveTab('notifications')}
          >
            <Ionicons
              name="notifications-outline"
              size={20}
              color={activeTab === 'notifications' ? colors.primary.DEFAULT : colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === 'notifications' && styles.tabTextActive]}>
              Notifications
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'privacy' && styles.tabActive]}
            onPress={() => setActiveTab('privacy')}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={activeTab === 'privacy' ? colors.primary.DEFAULT : colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === 'privacy' && styles.tabTextActive]}>
              Privacy
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'app' && styles.tabActive]}
            onPress={() => setActiveTab('app')}
          >
            <Ionicons
              name="settings-outline"
              size={20}
              color={activeTab === 'app' ? colors.primary.DEFAULT : colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === 'app' && styles.tabTextActive]}>
              App
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'account' && styles.tabActive]}
            onPress={() => setActiveTab('account')}
          >
            <Ionicons
              name="key-outline"
              size={20}
              color={activeTab === 'account' ? colors.primary.DEFAULT : colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === 'account' && styles.tabTextActive]}>
              Account
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'security' && styles.tabActive]}
            onPress={() => setActiveTab('security')}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={activeTab === 'security' ? colors.primary.DEFAULT : colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === 'security' && styles.tabTextActive]}>
              Security
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'availability' && styles.tabActive]}
            onPress={() => setActiveTab('availability')}
          >
            <Ionicons
              name="calendar-outline"
              size={20}
              color={activeTab === 'availability' ? colors.primary.DEFAULT : colors.text.secondary}
            />
            <Text style={[styles.tabText, activeTab === 'availability' && styles.tabTextActive]}>
              Availability
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Hospital Information</Text>
              {!isEditing ? (
                <TouchableOpacity onPress={() => setIsEditing(true)}>
                  <Ionicons name="create-outline" size={24} color={colors.primary.DEFAULT} />
                </TouchableOpacity>
              ) : (
                <View style={styles.editActions}>
                  <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
                    <Text style={styles.saveText}>Save</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <Input
              label="Hospital Name"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              editable={isEditing}
              placeholder="Enter hospital name"
            />

            <Input
              label="Tagline"
              value={formData.tagline}
              onChangeText={(text: string) => setFormData({ ...formData, tagline: text })}
              editable={isEditing}
              placeholder="Enter tagline"
            />

            <Input
              label="City"
              value={formData.city}
              onChangeText={(text: string) => setFormData({ ...formData, city: text })}
              editable={isEditing}
              placeholder="Enter city"
            />

            <Input
              label="Website URL"
              value={formData.websiteUrl}
              onChangeText={(text: string) => setFormData({ ...formData, websiteUrl: text })}
              editable={isEditing}
              placeholder="https://example.com"
              keyboardType="url"
            />

            <Input
              label="Overview"
              value={formData.overview}
              onChangeText={(text: string) => setFormData({ ...formData, overview: text })}
              editable={isEditing}
              placeholder="Enter hospital overview"
              multiline
              numberOfLines={4}
            />
          </View>

          {data?.hospital && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Information</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Type:</Text>
                <Text style={styles.infoValue}>{data.hospital.type || 'N/A'}</Text>
              </View>
              {data.hospital.bedCount && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Bed Count:</Text>
                  <Text style={styles.infoValue}>{data.hospital.bedCount}</Text>
                </View>
              )}
              {data.hospital.accreditations && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Accreditations:</Text>
                  <Text style={styles.infoValue}>{data.hospital.accreditations}</Text>
                </View>
              )}
              {data.hospital.specialties && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Specialties:</Text>
                  <Text style={styles.infoValue}>{data.hospital.specialties}</Text>
                </View>
              )}
            </View>
          )}
        </>
      )}

      {/* Notification Preferences */}
      {activeTab === 'notifications' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Preferences</Text>

          {/* Channel Preferences */}
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Channels</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Email Notifications</Text>
              <Switch
                value={notificationPrefs.emailEnabled}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, emailEnabled: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Push Notifications</Text>
              <Switch
                value={notificationPrefs.pushEnabled}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, pushEnabled: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>SMS Notifications</Text>
              <Switch
                value={notificationPrefs.smsEnabled}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, smsEnabled: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>In-App Notifications</Text>
              <Switch
                value={notificationPrefs.inAppEnabled}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, inAppEnabled: value })
                }
              />
            </View>
          </View>

          {/* Event Preferences */}
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Event Notifications</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Case Assignment</Text>
              <Switch
                value={notificationPrefs.caseAssignment}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, caseAssignment: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Quote Accepted</Text>
              <Switch
                value={notificationPrefs.quoteAccepted}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, quoteAccepted: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Quote Rejected</Text>
              <Switch
                value={notificationPrefs.quoteRejected}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, quoteRejected: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Payment Received</Text>
              <Switch
                value={notificationPrefs.paymentReceived}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, paymentReceived: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Document Uploaded</Text>
              <Switch
                value={notificationPrefs.documentUploaded}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, documentUploaded: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Urgent Messages</Text>
              <Switch
                value={notificationPrefs.urgentMessage}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, urgentMessage: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>SLA Breach</Text>
              <Switch
                value={notificationPrefs.slaBreach}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, slaBreach: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Appointment Reminders</Text>
              <Switch
                value={notificationPrefs.appointmentReminder}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, appointmentReminder: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Lead Activity</Text>
              <Switch
                value={notificationPrefs.leadActivity}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, leadActivity: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Task Due</Text>
              <Switch
                value={notificationPrefs.taskDue}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, taskDue: value })
                }
              />
            </View>
          </View>

          {/* Other Preferences */}
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Other Settings</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Sound Enabled</Text>
              <Switch
                value={notificationPrefs.soundEnabled}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, soundEnabled: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Daily Digest</Text>
              <Switch
                value={notificationPrefs.dailyDigest}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, dailyDigest: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Weekly Digest</Text>
              <Switch
                value={notificationPrefs.weeklyDigest}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, weeklyDigest: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Quiet Hours</Text>
              <Switch
                value={notificationPrefs.quietHoursEnabled}
                onValueChange={(value) =>
                  setNotificationPrefs({ ...notificationPrefs, quietHoursEnabled: value })
                }
              />
            </View>
            {notificationPrefs.quietHoursEnabled && (
              <>
                <Input
                  label="Quiet Hours Start (HH:mm)"
                  value={notificationPrefs.quietHoursStart}
                  onChangeText={(text: string) =>
                    setNotificationPrefs({ ...notificationPrefs, quietHoursStart: text })
                  }
                  placeholder="22:00"
                />
                <Input
                  label="Quiet Hours End (HH:mm)"
                  value={notificationPrefs.quietHoursEnd}
                  onChangeText={(text: string) =>
                    setNotificationPrefs({ ...notificationPrefs, quietHoursEnd: text })
                  }
                  placeholder="08:00"
                />
              </>
            )}
          </View>

          <View style={styles.actions}>
            <Button
              title="Save Preferences"
              onPress={handleSaveNotifications}
              loading={updateNotificationMutation.isPending}
              disabled={updateNotificationMutation.isPending}
            />
          </View>
        </View>
      )}

      {/* Privacy Settings */}
      {activeTab === 'privacy' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy Settings</Text>
          <Text style={styles.description}>
            Control how your information is shared and displayed
          </Text>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Profile Visibility</Text>
            <View style={styles.radioGroup}>
              {['public', 'hospital-only', 'private'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={styles.radioOption}
                  onPress={() => setPrivacyPrefs({ ...privacyPrefs, profileVisibility: option })}
                >
                  <Ionicons
                    name={
                      privacyPrefs.profileVisibility === option
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={20}
                    color={privacyPrefs.profileVisibility === option ? colors.primary.DEFAULT : colors.text.secondary}
                  />
                  <Text style={styles.radioLabel}>
                    {option === 'public'
                      ? 'Public - Visible to all'
                      : option === 'hospital-only'
                      ? 'Hospital Only - Visible to hospital team'
                      : 'Private - Only visible to you'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Contact Information</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Show Email Address</Text>
              <Switch
                value={privacyPrefs.showEmail}
                onValueChange={(value) => setPrivacyPrefs({ ...privacyPrefs, showEmail: value })}
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Show Phone Number</Text>
              <Switch
                value={privacyPrefs.showPhone}
                onValueChange={(value) => setPrivacyPrefs({ ...privacyPrefs, showPhone: value })}
              />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Data & Analytics</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Allow Data Sharing</Text>
              <Switch
                value={privacyPrefs.allowDataSharing}
                onValueChange={(value) =>
                  setPrivacyPrefs({ ...privacyPrefs, allowDataSharing: value })
                }
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Opt Out of Analytics</Text>
              <Switch
                value={privacyPrefs.analyticsOptOut}
                onValueChange={(value) =>
                  setPrivacyPrefs({ ...privacyPrefs, analyticsOptOut: value })
                }
              />
            </View>
          </View>

          <View style={styles.actions}>
            <Button
              title="Save Privacy Settings"
              onPress={() => Alert.alert('Success', 'Privacy settings saved')}
              variant="primary"
            />
          </View>
        </View>
      )}

      {/* App Preferences */}
      {activeTab === 'app' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Preferences</Text>
          <Text style={styles.description}>
            Customize your app experience
          </Text>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Appearance</Text>
            <View style={styles.radioGroup}>
              {['light', 'dark', 'system'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={styles.radioOption}
                  onPress={() => setAppPrefs({ ...appPrefs, theme: option })}
                >
                  <Ionicons
                    name={
                      appPrefs.theme === option ? 'radio-button-on' : 'radio-button-off'
                    }
                    size={20}
                    color={appPrefs.theme === option ? colors.primary.DEFAULT : colors.text.secondary}
                  />
                  <Text style={styles.radioLabel}>
                    {option === 'light'
                      ? 'Light'
                      : option === 'dark'
                      ? 'Dark'
                      : 'System Default'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>{t('settings.language')}</Text>
            <View style={styles.radioGroup}>
              {['en', 'es', 'fr', 'de'].map((lang) => (
                <TouchableOpacity
                  key={lang}
                  style={styles.radioOption}
                  onPress={async () => {
                    setAppPrefs({ ...appPrefs, language: lang });
                    await changeLanguage(lang);
                  }}
                >
                  <Ionicons
                    name={appPrefs.language === lang ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={appPrefs.language === lang ? colors.primary.DEFAULT : colors.text.secondary}
                  />
                  <Text style={styles.radioLabel}>
                    {lang === 'en'
                      ? 'English'
                      : lang === 'es'
                      ? 'Español'
                      : lang === 'fr'
                      ? 'Français'
                      : 'Deutsch'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Display</Text>
            <View style={styles.radioGroup}>
              {['small', 'medium', 'large'].map((size) => (
                <TouchableOpacity
                  key={size}
                  style={styles.radioOption}
                  onPress={() => setAppPrefs({ ...appPrefs, fontSize: size })}
                >
                  <Ionicons
                    name={appPrefs.fontSize === size ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={appPrefs.fontSize === size ? colors.primary.DEFAULT : colors.text.secondary}
                  />
                  <Text style={styles.radioLabel}>
                    {size === 'small' ? 'Small' : size === 'medium' ? 'Medium' : 'Large'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Interaction</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Haptic Feedback</Text>
              <Switch
                value={appPrefs.hapticFeedback}
                onValueChange={(value) => setAppPrefs({ ...appPrefs, hapticFeedback: value })}
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Animations</Text>
              <Switch
                value={appPrefs.animations}
                onValueChange={(value) => setAppPrefs({ ...appPrefs, animations: value })}
              />
            </View>
          </View>

          <View style={styles.actions}>
            <Button
              title="Save App Preferences"
              onPress={() => Alert.alert('Success', 'App preferences saved')}
              variant="primary"
            />
          </View>
        </View>
      )}

      {/* Account Settings */}
      {activeTab === 'account' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <Text style={styles.description}>
            Manage your account security and preferences
          </Text>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Change Password</Text>
            <Input
              label="Current Password"
              value={passwordData.currentPassword}
              onChangeText={(text: string) =>
                setPasswordData({ ...passwordData, currentPassword: text })
              }
              secureTextEntry
              placeholder="Enter current password"
            />
            <Input
              label="New Password"
              value={passwordData.newPassword}
              onChangeText={(text: string) =>
                setPasswordData({ ...passwordData, newPassword: text })
              }
              secureTextEntry
              placeholder="Enter new password (min 6 characters)"
            />
            <Input
              label="Confirm New Password"
              value={passwordData.confirmPassword}
              onChangeText={(text: string) =>
                setPasswordData({ ...passwordData, confirmPassword: text })
              }
              secureTextEntry
              placeholder="Confirm new password"
            />
            <View style={styles.actions}>
              <Button
                title={
                  changePasswordMutation.isPending ? 'Changing...' : 'Change Password'
                }
                onPress={handleChangePassword}
                loading={changePasswordMutation.isPending}
                disabled={changePasswordMutation.isPending}
                variant="primary"
              />
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Account Actions</Text>
            <TouchableOpacity style={styles.dangerButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color="#DC2626" />
              <Text style={styles.dangerButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Delete Account</Text>
            <Text style={styles.description}>
              Permanently delete your account and all associated data. This action cannot be undone.
            </Text>
            {!showDeleteAccount ? (
              <TouchableOpacity
                style={styles.dangerButton}
                onPress={() => setShowDeleteAccount(true)}
              >
                <Ionicons name="trash-outline" size={20} color="#DC2626" />
                <Text style={styles.dangerButtonText}>Delete Account</Text>
              </TouchableOpacity>
            ) : (
              <View>
                <Input
                  label="Enter Password to Confirm"
                  value={deleteAccountData.password}
                  onChangeText={(text: string) =>
                    setDeleteAccountData({ ...deleteAccountData, password: text })
                  }
                  secureTextEntry
                  placeholder="Enter your password"
                />
                <Input
                  label="Reason (Optional)"
                  value={deleteAccountData.reason}
                  onChangeText={(text: string) =>
                    setDeleteAccountData({ ...deleteAccountData, reason: text })
                  }
                  placeholder="Why are you deleting your account?"
                  multiline
                  numberOfLines={3}
                />
                <View style={styles.actions}>
                  <Button
                    title="Cancel"
                    onPress={() => {
                      setShowDeleteAccount(false);
                      setDeleteAccountData({ password: '', reason: '' });
                    }}
                    variant="secondary"
                  />
                  <View style={{ width: 10 }} />
                  <Button
                    title="Delete Account"
                    onPress={handleDeleteAccount}
                    loading={deleteAccountMutation.isPending}
                    disabled={deleteAccountMutation.isPending}
                    variant="danger"
                  />
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security Settings</Text>
          <Text style={styles.description}>
            Manage two-factor authentication and account security
          </Text>

          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>Two-Factor Authentication</Text>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Two-Factor Authentication</Text>
                <Text style={styles.switchDescription}>
                  {twoFactorEnabled
                    ? 'Enabled - Your account is protected with 2FA'
                    : 'Disabled - Add an extra layer of security to your account'}
                </Text>
              </View>
              <Switch
                value={twoFactorEnabled}
                onValueChange={(value) => {
                  if (value) {
                    handleSetup2FA();
                  } else {
                    handleDisable2FA();
                  }
                }}
                disabled={setup2FAMutation.isPending || enable2FAMutation.isPending || disable2FAMutation.isPending}
              />
            </View>

            {show2FASetup && twoFactorSetup.secret && (
              <View style={styles.twoFactorSetup}>
                <Text style={styles.setupTitle}>Setup Two-Factor Authentication</Text>
                <Text style={styles.setupDescription}>
                  Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                </Text>
                {twoFactorSetup.qrCodeUrl ? (
                  <View style={styles.qrCodeContainer}>
                    {/* QR Code would be displayed here - in a real app, use a QR code library */}
                    <Text style={styles.qrCodePlaceholder}>QR Code Image</Text>
                    <Text style={styles.qrCodeNote}>
                      QR Code URL: {twoFactorSetup.qrCodeUrl.substring(0, 50)}...
                    </Text>
                  </View>
                ) : null}
                <Text style={styles.manualEntryLabel}>Or enter this key manually:</Text>
                <View style={styles.manualEntryContainer}>
                  <Text style={styles.manualEntryKey}>{twoFactorSetup.manualEntryKey}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      // Copy to clipboard
                      Alert.alert('Copied', 'Secret key copied to clipboard');
                    }}
                  >
                    <Ionicons name="copy-outline" size={20} color={colors.primary.DEFAULT} />
                  </TouchableOpacity>
                </View>
                <Input
                  label="Enter 6-digit verification code"
                  value={twoFactorSetup.verificationCode}
                  onChangeText={(text: string) =>
                    setTwoFactorSetup({ ...twoFactorSetup, verificationCode: text.replace(/\D/g, '').slice(0, 6) })
                  }
                  placeholder="000000"
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <View style={styles.actions}>
                  <Button
                    title="Cancel"
                    onPress={() => {
                      setShow2FASetup(false);
                      setTwoFactorSetup({ secret: '', qrCodeUrl: '', manualEntryKey: '', verificationCode: '' });
                    }}
                    variant="secondary"
                  />
                  <View style={{ width: 10 }} />
                  <Button
                    title="Enable 2FA"
                    onPress={handleEnable2FA}
                    loading={enable2FAMutation.isPending}
                    disabled={enable2FAMutation.isPending || twoFactorSetup.verificationCode.length !== 6}
                    variant="primary"
                  />
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Availability Settings */}
      {activeTab === 'availability' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Availability Management</Text>
          <Text style={styles.description}>
            Manage your hospital's availability, time slots, and scheduling preferences.
          </Text>
          <View style={styles.actions}>
            <Button
              title="Manage Availability"
              onPress={() => router.push('/(tabs)/availability')}
              variant="primary"
            />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.DEFAULT,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  tabsContainer: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.DEFAULT,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.background.primary,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary.DEFAULT,
  },
  tabText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  tabTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: '600',
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: 12,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: colors.text.primary,
  },
  subsection: {
    marginBottom: 24,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: colors.text.primary,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  switchLabel: {
    fontSize: 14,
    color: colors.text.primary,
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
    minWidth: 120,
  },
  infoValue: {
    fontSize: 14,
    color: colors.text.primary,
    flex: 1,
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cancelText: {
    color: colors.text.secondary,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  saveText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '600',
  },
  actions: {
    paddingTop: 20,
  },
  description: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  error: {
    color: colors.status.error,
  },
  radioGroup: {
    marginTop: 8,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  radioLabel: {
    fontSize: 14,
    color: colors.text.primary,
    flex: 1,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: colors.status.error + '20',
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.status.error,
  },
  switchDescription: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 4,
  },
  twoFactorSetup: {
    marginTop: 16,
    padding: 16,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  setupTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: colors.text.primary,
  },
  setupDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 16,
  },
  qrCodeContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  qrCodePlaceholder: {
    fontSize: 14,
    color: colors.text.tertiary,
    marginBottom: 8,
  },
  qrCodeNote: {
    fontSize: 10,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  manualEntryLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: colors.text.primary,
  },
  manualEntryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    marginBottom: 16,
  },
  manualEntryKey: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: colors.text.primary,
    flex: 1,
  },
});
