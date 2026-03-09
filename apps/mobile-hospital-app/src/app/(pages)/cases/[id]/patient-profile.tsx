/**
 * Hospital App - Patient Profile Screen
 */

import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { patientProfileService } from '../../../../services/api/patient-profile';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../../theme';
import { PremiumCard } from '../../../../components/PremiumCard';

export default function PatientProfileScreen() {
  const { id, patientId } = useLocalSearchParams<{ id: string; patientId?: string }>();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['patient-profile', id, patientId],
    queryFn: () => {
      if (patientId) {
        return patientProfileService.getByPatientId(patientId);
      }
      return patientProfileService.getByCaseId(id!);
    },
  });

  const profile = data?.profile;

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading patient profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.center}>
        <Ionicons name="person-outline" size={64} color={colors.text.tertiary} />
        <Text style={styles.errorText}>Patient profile not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Patient Profile</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push(`/(pages)/cases/${id}/patient-profile/edit`)}
        >
          <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
        </TouchableOpacity>
      </View>

      {/* Avatar and Basic Info */}
      <PremiumCard style={styles.avatarCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{profile.name?.charAt(0)?.toUpperCase() || 'P'}</Text>
          </View>
          <View style={styles.nameContainer}>
            <Text style={styles.patientName}>{profile.name}</Text>
            {profile.email && (
              <View style={styles.infoRow}>
                <Ionicons name="mail-outline" size={14} color={colors.text.tertiary} />
                <Text style={styles.infoText}>{profile.email}</Text>
              </View>
            )}
            {profile.phone && (
              <View style={styles.infoRow}>
                <Ionicons name="call-outline" size={14} color={colors.text.tertiary} />
                <Text style={styles.infoText}>{profile.phone}</Text>
              </View>
            )}
          </View>
        </View>
      </PremiumCard>

      {/* Personal Information */}
      <PremiumCard style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        {profile.dateOfBirth && (
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Date of Birth</Text>
              <Text style={styles.infoValue}>
                {new Date(profile.dateOfBirth).toLocaleDateString()}
              </Text>
            </View>
          </View>
        )}
        {profile.gender && (
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="person-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Gender</Text>
              <Text style={styles.infoValue}>
                {profile.gender === 'M' ? 'Male' : profile.gender === 'F' ? 'Female' : 'Other'}
              </Text>
            </View>
          </View>
        )}
        {profile.country && (
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="globe-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Country</Text>
              <Text style={styles.infoValue}>{profile.country}</Text>
            </View>
          </View>
        )}
        {profile.address && (
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="location-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>
                {profile.address}
                {profile.city && `, ${profile.city}`}
                {profile.postalCode && ` ${profile.postalCode}`}
              </Text>
            </View>
          </View>
        )}
      </PremiumCard>

      {/* Emergency Contact */}
      {profile.emergencyContact && (
        <PremiumCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Emergency Contact</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="person-add-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{profile.emergencyContact.name}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="people-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Relationship</Text>
              <Text style={styles.infoValue}>{profile.emergencyContact.relationship}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="call-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{profile.emergencyContact.phone}</Text>
            </View>
          </View>
          {profile.emergencyContact.email && (
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="mail-outline" size={18} color={colors.primary.DEFAULT} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{profile.emergencyContact.email}</Text>
              </View>
            </View>
          )}
        </PremiumCard>
      )}

      {/* Passport Details */}
      {profile.passportDetails && (
        <PremiumCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Passport Details</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="document-text-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Passport Number</Text>
              <Text style={styles.infoValue}>{profile.passportDetails.number}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Expiry Date</Text>
              <Text style={styles.infoValue}>
                {new Date(profile.passportDetails.expiryDate).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="flag-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Issuing Country</Text>
              <Text style={styles.infoValue}>{profile.passportDetails.issuingCountry}</Text>
            </View>
          </View>
        </PremiumCard>
      )}

      {/* Preferences */}
      <PremiumCard style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        {profile.preferredLanguage && (
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="language-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Preferred Language</Text>
              <Text style={styles.infoValue}>{profile.preferredLanguage}</Text>
            </View>
          </View>
        )}
        {profile.timeZone && (
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name="time-outline" size={18} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Time Zone</Text>
              <Text style={styles.infoValue}>{profile.timeZone}</Text>
            </View>
          </View>
        )}
      </PremiumCard>

      {/* Medical Profile Link */}
      <TouchableOpacity
        style={styles.medicalProfileButton}
        onPress={() => router.push(`/(pages)/cases/${id}/patient-profile/medical`)}
      >
        <Ionicons name="medical-outline" size={20} color={colors.text.inverse} />
        <Text style={styles.medicalProfileButtonText}>View Medical Profile</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.text.inverse} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  content: {
    padding: spacing.base,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  errorText: {
    marginTop: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
    textAlign: 'center',
  },
  editButton: {
    padding: spacing.sm,
  },
  backButtonText: {
    marginTop: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  avatarCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  nameContainer: {
    flex: 1,
  },
  patientName: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sectionCard: {
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  infoText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  medicalProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  medicalProfileButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.inverse,
    marginHorizontal: spacing.sm,
    flex: 1,
    textAlign: 'center',
  },
});
