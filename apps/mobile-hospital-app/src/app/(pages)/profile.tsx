/**
 * Hospital App - Profile Screen
 */

import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { profileService } from '../../services/api/profile';
import { colors, spacing, typography, shadows } from '../../theme';
import { PremiumCard } from '../../components/PremiumCard';
import ProfileHistoryModal from '../../components/profile/ProfileHistoryModal';
import { useState } from 'react';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-profile'],
    queryFn: () => profileService.get(),
  });

  const [showHistory, setShowHistory] = useState(false);
  const { data: historyData } = useQuery({
    queryKey: ['hospital-profile-history'],
    queryFn: () => (profileService as any).getHistory(),
    enabled: showHistory,
  });

  const profile = data?.profile;

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {profile?.approvalStatus === 'PENDING' && (
        <View style={styles.pendingBanner}>
          <Ionicons name="time-outline" size={20} color={colors.status.warning} />
          <Text style={styles.pendingBannerText}>
            Profile update is currently under review by the platform team.
          </Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.historyButton} onPress={() => setShowHistory(true)}>
            <Ionicons name="time-outline" size={20} color={colors.primary.DEFAULT} />
            <Text style={styles.historyButtonText}>History</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.approvalBadge, { backgroundColor: getApprovalColor(profile?.approvalStatus) + '15' }]}>
            <View style={[styles.statusDot, { backgroundColor: getApprovalColor(profile?.approvalStatus) }]} />
            <Text style={[styles.approvalText, { color: getApprovalColor(profile?.approvalStatus) }]}>
              {profile?.approvalStatus || 'APPROVED'}
            </Text>
          </View>
        </View>

        <View style={styles.avatarContainer}>
          {profile?.logo ? (
            <Image source={{ uri: profile.logo }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Ionicons name="business" size={48} color={colors.primary.DEFAULT} />
            </View>
          )}
          {profile?.emergencyServices && (
            <View style={styles.emergencyBadge}>
              <Ionicons name="flash" size={12} color={colors.text.inverse} />
              <Text style={styles.emergencyBadgeText}>24/7 ER</Text>
            </View>
          )}
        </View>
        <Text style={styles.name}>{profile?.name || user?.name || 'Hospital'}</Text>
        {profile?.city && (
          <View style={styles.locationContainer}>
            <Ionicons name="location-sharp" size={14} color={colors.text.tertiary} />
            <Text style={styles.location}>{profile.city}, {profile.country}</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        {/* Infrastructure Highlights */}
        {profile?.infrastructure && (
          <View style={styles.infraGrid}>
            <PremiumCard style={styles.infraCard}>
              <Ionicons name="bed-outline" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.infraValue}>{profile.infrastructure.totalBeds}</Text>
              <Text style={styles.infraLabel}>Total Beds</Text>
            </PremiumCard>
            <PremiumCard style={styles.infraCard}>
              <Ionicons name="fitness-outline" size={24} color={colors.secondary.DEFAULT} />
              <Text style={styles.infraValue}>{profile.infrastructure.icuBeds}</Text>
              <Text style={styles.infraLabel}>ICU Beds</Text>
            </PremiumCard>
            <PremiumCard style={styles.infraCard}>
              <Ionicons name="medkit-outline" size={24} color={colors.status.info} />
              <Text style={styles.infraValue}>{profile.infrastructure.operatingTheaters}</Text>
              <Text style={styles.infraLabel}>Surgery OTs</Text>
            </PremiumCard>
          </View>
        )}

        <PremiumCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Hospital Overview</Text>
          <Text style={styles.sectionContent}>
            {profile?.description || 'No description provided.'}
          </Text>
        </PremiumCard>

        {/* Departments */}
        {profile?.departments && profile.departments.length > 0 && (
          <PremiumCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Departments</Text>
            <View style={styles.tagsContainer}>
              {profile.departments.map((dept, index) => (
                <View key={index} style={styles.deptTag}>
                  <Text style={styles.deptTagText}>{dept}</Text>
                </View>
              ))}
            </View>
          </PremiumCard>
        )}

        {/* Specialties */}
        {profile?.specialties && profile.specialties.length > 0 && (
          <PremiumCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Specialized Services</Text>
            <View style={styles.tagsContainer}>
              {profile.specialties.map((specialty, index) => (
                <View key={index} style={styles.specialtyTag}>
                  <Text style={styles.specialtyTagText}>{specialty}</Text>
                </View>
              ))}
            </View>
          </PremiumCard>
        )}

        {/* Accreditations & Compliance */}
        {(profile?.accreditations?.length || 0) > 0 && (
          <PremiumCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Global Compliance</Text>
            {profile?.accreditations.map((accreditation: string, index: number) => (
              <View key={index} style={styles.accreditationItem}>
                <View style={styles.accreditationIcon}>
                  <Ionicons name="shield-checkmark" size={20} color={colors.status.success} />
                </View>
                <View style={styles.accreditationInfo}>
                  <Text style={styles.accreditationName}>{accreditation}</Text>
                  <Text style={styles.accreditationStatus}>Verified Audit</Text>
                </View>
              </View>
            ))}
          </PremiumCard>
        )}

        {/* Facilities */}
        {profile?.facilities && profile.facilities.length > 0 && (
          <PremiumCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>On-Site Facilities</Text>
            <View style={styles.tagsContainer}>
              {profile.facilities.map((facility: string, index: number) => (
                <View key={index} style={styles.facilityTag}>
                  <Ionicons name="checkmark-circle-outline" size={14} color={colors.status.info} />
                  <Text style={styles.facilityTagText}>{facility}</Text>
                </View>
              ))}
            </View>
          </PremiumCard>
        )}

        {/* Medical Team */}
        {profile?.doctors && profile.doctors.length > 0 && (
          <PremiumCard title="Medical Team Highlights" icon="people-outline" scrollable horizontal variant="outlined">
            <View style={styles.doctorList}>
              {profile.doctors.map((doctor: any) => (
                <View key={doctor.id} style={styles.doctorCard}>
                  <View style={styles.doctorAvatar}>
                    <Ionicons name="person" size={24} color={colors.primary.DEFAULT} />
                  </View>
                  <Text style={styles.doctorName} numberOfLines={1}>{doctor.name}</Text>
                  <Text style={styles.doctorSpecialty} numberOfLines={1}>{doctor.specialization}</Text>
                </View>
              ))}
            </View>
          </PremiumCard>
        )}

        {/* Contact Information */}
        <PremiumCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Establishment Contact</Text>
          {profile?.phone && (
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="call" size={18} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.infoText}>{profile.phone}</Text>
            </View>
          )}
          {profile?.address && (
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="navigate" size={18} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.infoText}>{profile.address}</Text>
            </View>
          )}
          {profile?.website && (
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="globe" size={18} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.infoText}>{profile.website}</Text>
            </View>
          )}
        </PremiumCard>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push('/(pages)/profile/edit')}
        >
          <Ionicons name="create" size={20} color={colors.text.inverse} />
          <Text style={styles.editText}>Update Profile & Capability</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.status.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <ProfileHistoryModal
        visible={showHistory}
        onClose={() => setShowHistory(false)}
        history={historyData || []}
      />
    </ScrollView>
  );
}

function getApprovalColor(status?: string): string {
  switch (status) {
    case 'APPROVED': return colors.status.success;
    case 'PENDING': return colors.status.warning;
    case 'REJECTED': return colors.status.error;
    default: return colors.status.success;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.base,
    backgroundColor: colors.background.primary,
  },
  loadingText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    paddingTop: 60,
    alignItems: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    ...shadows.md,
  },
  pendingBanner: {
    backgroundColor: colors.status.warning + '15',
    padding: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.status.warning + '30',
  },
  pendingBannerText: {
    fontSize: 13,
    color: colors.status.warning,
    fontWeight: typography.fontWeight.medium,
    flex: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.l,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approvalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  approvalText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  avatarContainer: {
    marginBottom: spacing.base,
    position: 'relative',
    ...shadows.md,
  },
  emergencyBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: colors.status.error,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 2,
    borderColor: colors.background.primary,
  },
  emergencyBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: colors.background.primary,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary.subtle,
    borderWidth: 4,
    borderColor: colors.background.primary,
  },
  name: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  content: {
    padding: spacing.base,
    gap: spacing.base,
  },
  infraGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  infraCard: {
    flex: 1,
    padding: spacing.base,
    alignItems: 'center',
    borderRadius: 20,
  },
  infraValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.xs,
  },
  infraLabel: {
    fontSize: 10,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'uppercase',
  },
  sectionCard: {
    padding: spacing.lg,
    borderRadius: 24,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionContent: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: 24,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  deptTag: {
    backgroundColor: colors.secondary.subtle,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  deptTagText: {
    fontSize: typography.fontSize.sm,
    color: colors.secondary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  specialtyTag: {
    backgroundColor: colors.primary.subtle,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  specialtyTagText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  facilityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.gray[100],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  facilityTagText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  accreditationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    marginBottom: spacing.base,
  },
  accreditationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.status.success + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accreditationInfo: {
    flex: 1,
  },
  accreditationName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  accreditationStatus: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    marginBottom: spacing.base,
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    flex: 1,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 20,
    gap: spacing.sm,
    ...shadows.md,
    marginTop: spacing.base,
  },
  editText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.base,
    gap: spacing.sm,
    marginTop: spacing.base,
  },
  logoutText: {
    color: colors.status.error,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  doctorList: {
    flexDirection: 'row',
    gap: spacing.base,
    paddingVertical: spacing.sm,
  },
  doctorCard: {
    width: 140,
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  doctorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  doctorName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    textAlign: 'center',
  },
  doctorSpecialty: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 2,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
  },
  historyButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
});
