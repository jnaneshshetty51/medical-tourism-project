/**
 * Hospital App - Team Invite Screen
 */

import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { teamService } from '../../../services/api/team';
import { Input, Button } from '@medical-tourism-project/mobile-shared';
import { colors, spacing, typography, shadows } from '../../../theme';
import { Ionicons } from '@expo/vector-icons';

interface RoleOption {
  value: string;
  label: string;
  description: string;
  icon: string;
  permissions: string[];
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: 'COORDINATOR',
    label: 'Coordinator',
    description: 'Full access to manage cases, quotes, and team members',
    icon: 'shield-checkmark',
    permissions: [
      'Manage all cases and quotes',
      'Invite and manage team members',
      'View analytics and reports',
      'Access billing information',
      'Configure hospital settings',
    ],
  },
  {
    value: 'BILLING',
    label: 'Billing',
    description: 'Access to billing and financial information',
    icon: 'card',
    permissions: [
      'View and manage invoices',
      'Process payments',
      'View financial reports',
      'Access billing documents',
    ],
  },
  {
    value: 'LIAISON',
    label: 'Liaison',
    description: 'Patient communication and case coordination',
    icon: 'chatbubbles',
    permissions: [
      'Communicate with patients',
      'View assigned cases',
      'Update case status',
      'Schedule appointments',
    ],
  },
];

export default function TeamInviteScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'LIAISON',
    customMessage: '',
  });
  const [showPermissions, setShowPermissions] = useState<string | null>(null);
  const [showEmailCustomization, setShowEmailCustomization] = useState(false);

  const inviteMutation = useMutation({
    mutationFn: (data: { email: string; role: string; name?: string; customMessage?: string }) =>
      teamService.invite(data),
    onSuccess: () => {
      Alert.alert('Success', 'Invitation sent successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to send invitation');
    },
  });

  const handleSubmit = () => {
    if (!formData.email) {
      Alert.alert('Error', 'Email is required');
      return;
    }

    inviteMutation.mutate({
      email: formData.email,
      role: formData.role,
      name: formData.name || undefined,
      customMessage: formData.customMessage || undefined,
    });
  };

  const selectedRole = ROLE_OPTIONS.find((r) => r.value === formData.role);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Invite Team Member</Text>
        <Text style={styles.description}>
          Send an invitation to join your hospital team
        </Text>

        <View style={styles.form}>
          <Input
            label="Email Address *"
            placeholder="colleague@example.com"
            value={formData.email}
            onChangeText={(text: string) => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Name (Optional)"
            placeholder="Full name"
            value={formData.name}
            onChangeText={(text: string) => setFormData({ ...formData, name: text })}
          />

          {/* Enhanced Role Selection */}
          <View style={styles.roleSection}>
            <Text style={styles.roleLabel}>Select Role *</Text>
            <Text style={styles.roleSubtext}>
              Choose the role that best matches this team member's responsibilities
            </Text>
            <View style={styles.roleOptions}>
              {ROLE_OPTIONS.map((role) => (
                <TouchableOpacity
                  key={role.value}
                  style={[
                    styles.roleCard,
                    formData.role === role.value && styles.roleCardSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, role: role.value })}
                >
                  <View style={styles.roleCardHeader}>
                    <View style={styles.roleCardLeft}>
                      <View
                        style={[
                          styles.roleIconContainer,
                          formData.role === role.value && styles.roleIconContainerSelected,
                        ]}
                      >
                        <Ionicons
                          name={role.icon as any}
                          size={24}
                          color={formData.role === role.value ? colors.primary.DEFAULT : colors.text.secondary}
                        />
                      </View>
                      <View style={styles.roleCardInfo}>
                        <Text
                          style={[
                            styles.roleCardTitle,
                            formData.role === role.value && styles.roleCardTitleSelected,
                          ]}
                        >
                          {role.label}
                        </Text>
                        <Text style={styles.roleCardDescription}>{role.description}</Text>
                      </View>
                    </View>
                    {formData.role === role.value && (
                      <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Permission Configuration */}
          {selectedRole && (
            <View style={styles.permissionsSection}>
              <TouchableOpacity
                style={styles.permissionsHeader}
                onPress={() => setShowPermissions(showPermissions === selectedRole.value ? null : selectedRole.value)}
              >
                <View style={styles.permissionsHeaderLeft}>
                  <Ionicons name="lock-closed" size={20} color={colors.text.primary} />
                  <Text style={styles.permissionsTitle}>Role Permissions</Text>
                </View>
                <Ionicons
                  name={showPermissions === selectedRole.value ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text.secondary}
                />
              </TouchableOpacity>
              {showPermissions === selectedRole.value && (
                <View style={styles.permissionsList}>
                  {selectedRole.permissions.map((permission, index) => (
                    <View key={index} style={styles.permissionItem}>
                      <Ionicons name="checkmark-circle" size={16} color={colors.status.success} />
                      <Text style={styles.permissionText}>{permission}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Email Template Customization */}
          <View style={styles.emailSection}>
            <TouchableOpacity
              style={styles.emailHeader}
              onPress={() => setShowEmailCustomization(!showEmailCustomization)}
            >
              <View style={styles.emailHeaderLeft}>
                <Ionicons name="mail" size={20} color={colors.text.primary} />
                <Text style={styles.emailTitle}>Customize Email Message</Text>
              </View>
              <Ionicons
                name={showEmailCustomization ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.text.secondary}
              />
            </TouchableOpacity>
            {showEmailCustomization && (
              <View style={styles.emailCustomization}>
                <Text style={styles.emailSubtext}>
                  Add a personal message to the invitation email (optional)
                </Text>
                <Input
                  label="Custom Message"
                  placeholder="Welcome to our team! We're excited to have you join us..."
                  value={formData.customMessage}
                  onChangeText={(text: string) => setFormData({ ...formData, customMessage: text })}
                  multiline
                  numberOfLines={4}
                  style={styles.emailInput}
                />
              </View>
            )}
          </View>

          <Button
            title={inviteMutation.isPending ? 'Sending...' : 'Send Invitation'}
            onPress={handleSubmit}
            disabled={inviteMutation.isPending || !formData.email}
            loading={inviteMutation.isPending}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  content: {
    padding: spacing.xl,
  },
  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
  },
  form: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderRadius: 16,
    ...shadows.md,
  },
  roleSection: {
    marginBottom: spacing.base,
  },
  roleLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  roleSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.base,
  },
  roleOptions: {
    gap: spacing.sm,
  },
  roleCard: {
    borderWidth: 2,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    marginBottom: spacing.sm,
  },
  roleCardSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  roleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roleCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  roleIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.base,
  },
  roleIconContainerSelected: {
    backgroundColor: colors.primary.subtle,
  },
  roleCardInfo: {
    flex: 1,
  },
  roleCardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  roleCardTitleSelected: {
    color: colors.primary.DEFAULT,
  },
  roleCardDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  permissionsSection: {
    marginTop: spacing.base,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    overflow: 'hidden',
  },
  permissionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
  },
  permissionsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  permissionsTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  permissionsList: {
    padding: spacing.base,
    backgroundColor: colors.background.primary,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  permissionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    flex: 1,
  },
  emailSection: {
    marginTop: spacing.base,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    overflow: 'hidden',
  },
  emailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
  },
  emailHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emailTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  emailCustomization: {
    padding: spacing.base,
    backgroundColor: colors.background.primary,
  },
  emailSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  emailInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
