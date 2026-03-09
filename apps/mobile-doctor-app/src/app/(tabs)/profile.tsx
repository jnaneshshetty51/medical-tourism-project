/**
 * Doctor App - Profile Screen
 * View and edit doctor profile
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { profileService } from '../../services/api/profile';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { Skeleton } from '../../components/SkeletonLoader';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-profile'],
    queryFn: () => profileService.get(),
  });

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    title: '',
    specialization: '',
    subSpecialty: '',
    medicalDegree: '',
    university: '',
    graduationYear: '',
    licenseNumber: '',
    yearsExperience: '',
    bio: '',
    consultationFee: '',
    consultationCurrency: 'USD',
    acceptsNewPatients: true,
  });

  // Initialize form data when profile loads
  useEffect(() => {
    if (data?.profile) {
      const profile = data.profile;
      setFormData({
        name: profile.user.name || '',
        phone: profile.user.phone || '',
        title: profile.doctor.title || '',
        specialization: profile.doctor.specialization || '',
        subSpecialty: profile.doctor.subSpecialty || '',
        medicalDegree: profile.doctor.medicalDegree || '',
        university: profile.doctor.university || '',
        graduationYear: profile.doctor.graduationYear?.toString() || '',
        licenseNumber: profile.doctor.licenseNumber || '',
        yearsExperience: profile.doctor.yearsExperience?.toString() || '',
        bio: profile.doctor.bio || '',
        consultationFee: profile.doctor.consultationFee?.toString() || '',
        consultationCurrency: profile.doctor.consultationCurrency || 'USD',
        acceptsNewPatients: profile.doctor.acceptsNewPatients ?? true,
      });
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => profileService.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-profile'] });
      Alert.alert('Success', 'Profile updated successfully');
      setIsEditing(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update profile');
    },
  });

  const handleSave = () => {
    const updateData: any = {
      name: formData.name,
      phone: formData.phone,
      title: formData.title,
      specialization: formData.specialization,
      subSpecialty: formData.subSpecialty || undefined,
      medicalDegree: formData.medicalDegree || undefined,
      university: formData.university || undefined,
      graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : undefined,
      licenseNumber: formData.licenseNumber || undefined,
      yearsExperience: formData.yearsExperience ? parseInt(formData.yearsExperience) : undefined,
      bio: formData.bio || undefined,
      consultationFee: formData.consultationFee ? parseFloat(formData.consultationFee) : undefined,
      consultationCurrency: formData.consultationCurrency,
      acceptsNewPatients: formData.acceptsNewPatients,
    };

    updateMutation.mutate(updateData);
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  if (isLoading && !data) {
    return (
      <ErrorBoundary>
        <ScrollView style={styles.container}>
          <View style={styles.header}>
            <Skeleton width={100} height={100} borderRadius={50} />
            <Skeleton width={200} height={24} style={{ marginTop: 16, marginBottom: 8 }} />
            <Skeleton width={150} height={16} style={{ marginBottom: 4 }} />
            <Skeleton width={120} height={16} />
          </View>
          <View style={styles.section}>
            <Skeleton width={200} height={20} style={{ marginBottom: 16 }} />
            <Skeleton width="100%" height={16} style={{ marginBottom: 12 }} />
            <Skeleton width="90%" height={16} style={{ marginBottom: 12 }} />
            <Skeleton width="95%" height={16} />
          </View>
          <View style={styles.section}>
            <Skeleton width={200} height={20} style={{ marginBottom: 16 }} />
            <Skeleton width="100%" height={16} style={{ marginBottom: 12 }} />
            <Skeleton width="80%" height={16} style={{ marginBottom: 12 }} />
            <Skeleton width="90%" height={16} />
          </View>
        </ScrollView>
      </ErrorBoundary>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Error loading profile</Text>
        <TouchableOpacity onPress={() => refetch()} style={{ marginTop: 16, backgroundColor: '#007AFF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const profile = data?.profile;

  return (
    <ErrorBoundary>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            {profile?.doctor.photoUrl ? (
              <Ionicons name="person" size={48} color="#007AFF" />
            ) : (
              <Ionicons name="medical" size={48} color="#007AFF" />
            )}
          </View>
          <Text style={styles.name}>
            {profile?.doctor.title ? `${profile.doctor.title} ` : ''}
            {profile?.user.name || 'Doctor'}
          </Text>
          <Text style={styles.email}>{profile?.user.email}</Text>
          {profile?.doctor.specialization && (
            <Text style={styles.specialization}>{profile.doctor.specialization}</Text>
          )}
          {profile?.doctor.hospital && (
            <Text style={styles.hospital}>{profile.doctor.hospital.name}</Text>
          )}
        </View>

        {/* Edit Button */}
        <View style={styles.actions}>
          {!isEditing ? (
            <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
              <Ionicons name="create-outline" size={20} color="#007AFF" />
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.editActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setIsEditing(false);
                  // Reset form data
                  if (profile) {
                    setFormData({
                      name: profile.user.name || '',
                      phone: profile.user.phone || '',
                      title: profile.doctor.title || '',
                      specialization: profile.doctor.specialization || '',
                      subSpecialty: profile.doctor.subSpecialty || '',
                      medicalDegree: profile.doctor.medicalDegree || '',
                      university: profile.doctor.university || '',
                      graduationYear: profile.doctor.graduationYear?.toString() || '',
                      licenseNumber: profile.doctor.licenseNumber || '',
                      yearsExperience: profile.doctor.yearsExperience?.toString() || '',
                      bio: profile.doctor.bio || '',
                      consultationFee: profile.doctor.consultationFee?.toString() || '',
                      consultationCurrency: profile.doctor.consultationCurrency || 'USD',
                      acceptsNewPatients: profile.doctor.acceptsNewPatients ?? true,
                    });
                  }
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
                disabled={updateMutation.isPending}
              >
                <Text style={styles.saveButtonText}>
                  {updateMutation.isPending ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Profile Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          {isEditing ? (
            <>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Full Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="Enter your full name"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Phone</Text>
                <TextInput
                  style={styles.input}
                  value={formData.phone}
                  onChangeText={(text) => setFormData({ ...formData, phone: text })}
                  placeholder="Enter phone number"
                  keyboardType="phone-pad"
                />
              </View>
            </>
          ) : (
            <>
              <View style={styles.infoRow}>
                <Ionicons name="person" size={20} color="#666" />
                <Text style={styles.infoLabel}>Name:</Text>
                <Text style={styles.infoValue}>{profile?.user.name || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="call" size={20} color="#666" />
                <Text style={styles.infoLabel}>Phone:</Text>
                <Text style={styles.infoValue}>{profile?.user.phone || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="mail" size={20} color="#666" />
                <Text style={styles.infoLabel}>Email:</Text>
                <Text style={styles.infoValue}>{profile?.user.email}</Text>
              </View>
            </>
          )}
        </View>

        {/* Professional Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Professional Information</Text>
          {isEditing ? (
            <>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Title</Text>
                <TextInput
                  style={styles.input}
                  value={formData.title}
                  onChangeText={(text) => setFormData({ ...formData, title: text })}
                  placeholder="e.g., Dr., Prof."
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Specialization *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.specialization}
                  onChangeText={(text) => setFormData({ ...formData, specialization: text })}
                  placeholder="e.g., Cardiology, Orthopedics"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Sub-Specialty</Text>
                <TextInput
                  style={styles.input}
                  value={formData.subSpecialty}
                  onChangeText={(text) => setFormData({ ...formData, subSpecialty: text })}
                  placeholder="Optional sub-specialty"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Medical Degree</Text>
                <TextInput
                  style={styles.input}
                  value={formData.medicalDegree}
                  onChangeText={(text) => setFormData({ ...formData, medicalDegree: text })}
                  placeholder="e.g., MD, MBBS"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>University</Text>
                <TextInput
                  style={styles.input}
                  value={formData.university}
                  onChangeText={(text) => setFormData({ ...formData, university: text })}
                  placeholder="University name"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Graduation Year</Text>
                <TextInput
                  style={styles.input}
                  value={formData.graduationYear}
                  onChangeText={(text) => setFormData({ ...formData, graduationYear: text })}
                  placeholder="YYYY"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>License Number</Text>
                <TextInput
                  style={styles.input}
                  value={formData.licenseNumber}
                  onChangeText={(text) => setFormData({ ...formData, licenseNumber: text })}
                  placeholder="Medical license number"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Years of Experience</Text>
                <TextInput
                  style={styles.input}
                  value={formData.yearsExperience}
                  onChangeText={(text) => setFormData({ ...formData, yearsExperience: text })}
                  placeholder="Number of years"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Bio</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.bio}
                  onChangeText={(text) => setFormData({ ...formData, bio: text })}
                  placeholder="Professional biography"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </>
          ) : (
            <>
              {profile?.doctor.title && (
                <View style={styles.infoRow}>
                  <Ionicons name="briefcase" size={20} color="#666" />
                  <Text style={styles.infoLabel}>Title:</Text>
                  <Text style={styles.infoValue}>{profile.doctor.title}</Text>
                </View>
              )}
              <View style={styles.infoRow}>
                <Ionicons name="medical" size={20} color="#666" />
                <Text style={styles.infoLabel}>Specialization:</Text>
                <Text style={styles.infoValue}>{profile?.doctor.specialization || 'N/A'}</Text>
              </View>
              {profile?.doctor.subSpecialty && (
                <View style={styles.infoRow}>
                  <Ionicons name="star" size={20} color="#666" />
                  <Text style={styles.infoLabel}>Sub-Specialty:</Text>
                  <Text style={styles.infoValue}>{profile.doctor.subSpecialty}</Text>
                </View>
              )}
              {profile?.doctor.medicalDegree && (
                <View style={styles.infoRow}>
                  <Ionicons name="school" size={20} color="#666" />
                  <Text style={styles.infoLabel}>Degree:</Text>
                  <Text style={styles.infoValue}>{profile.doctor.medicalDegree}</Text>
                </View>
              )}
              {profile?.doctor.university && (
                <View style={styles.infoRow}>
                  <Ionicons name="library" size={20} color="#666" />
                  <Text style={styles.infoLabel}>University:</Text>
                  <Text style={styles.infoValue}>{profile.doctor.university}</Text>
                </View>
              )}
              {profile?.doctor.yearsExperience !== null && (
                <View style={styles.infoRow}>
                  <Ionicons name="time" size={20} color="#666" />
                  <Text style={styles.infoLabel}>Experience:</Text>
                  <Text style={styles.infoValue}>
                    {profile?.doctor?.yearsExperience || 0} years
                  </Text>
                </View>
              )}
              {profile?.doctor.bio && (
                <View style={styles.bioContainer}>
                  <Text style={styles.bioLabel}>Bio:</Text>
                  <Text style={styles.bioText}>{profile.doctor.bio}</Text>
                </View>
              )}
            </>
          )}
        </View>

        {/* Practice Information */}
        {!isEditing && profile?.doctor.consultationFee !== null && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Practice Information</Text>
            <View style={styles.infoRow}>
              <Ionicons name="cash" size={20} color="#666" />
              <Text style={styles.infoLabel}>Consultation Fee:</Text>
              <Text style={styles.infoValue}>
                {profile?.doctor?.consultationCurrency} {profile?.doctor?.consultationFee}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="people" size={20} color="#666" />
              <Text style={styles.infoLabel}>Accepts New Patients:</Text>
              <Text style={styles.infoValue}>
                {profile?.doctor?.acceptsNewPatients ? 'Yes' : 'No'}
              </Text>
            </View>
          </View>
        )}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#ff3b30" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginTop: 12,
    textAlign: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  specialization: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 4,
  },
  hospital: {
    fontSize: 14,
    color: '#999',
  },
  actions: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  editButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    minWidth: 120,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  bioContainer: {
    marginTop: 8,
  },
  bioLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  bioText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    minHeight: 100,
    maxHeight: 150,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 20,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    gap: 8,
  },
  logoutText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: '600',
  },
});
