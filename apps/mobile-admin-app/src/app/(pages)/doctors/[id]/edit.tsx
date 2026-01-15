/**
 * Admin App - Edit Doctor Screen
 */

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { doctorsService } from '../../../services/api/doctors';
import { hospitalsService } from '../../../services/api/hospitals';
import { colors, spacing, typography, shadows } from '../../../theme';

export default function EditDoctorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isNew = id === 'new';

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    hospitalId: '',
    specialization: '',
    subSpecialty: '',
    medicalDegree: '',
    university: '',
    graduationYear: '',
    licenseNumber: '',
    yearsExperience: '',
    title: '',
    bio: '',
    consultationFee: '',
    maxCasesPerMonth: '20',
    isFeatured: false,
    password: '', // Only for new doctors
  });

  // Fetch doctor data if editing
  const { data: doctorData, isLoading: loadingDoctor } = useQuery({
    queryKey: ['admin-doctor', id],
    queryFn: () => doctorsService.getById(id!),
    enabled: !isNew,
  });

  // Fetch hospitals for dropdown
  const { data: hospitalsData } = useQuery({
    queryKey: ['admin-hospitals'],
    queryFn: () => hospitalsService.getAll({ limit: 1000 }),
  });

  // Populate form when doctor data loads
  useEffect(() => {
    if (doctorData?.doctor && !isNew) {
      setFormData({
        firstName: doctorData.doctor.firstName,
        lastName: doctorData.doctor.lastName,
        email: doctorData.doctor.email,
        phone: doctorData.doctor.phone || '',
        hospitalId: doctorData.doctor.hospitalId,
        specialization: doctorData.doctor.specialization,
        subSpecialty: '',
        medicalDegree: '',
        university: '',
        graduationYear: '',
        licenseNumber: doctorData.doctor.licenseNumber,
        yearsExperience: '',
        title: '',
        bio: '',
        consultationFee: '',
        maxCasesPerMonth: '20',
        isFeatured: false,
        password: '',
      });
    }
  }, [doctorData, isNew]);

  const createMutation = useMutation({
    mutationFn: (data: any) => doctorsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
      Alert.alert('Success', 'Doctor created successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create doctor');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => doctorsService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
      queryClient.invalidateQueries({ queryKey: ['admin-doctor', id] });
      Alert.alert('Success', 'Doctor updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update doctor');
    },
  });

  const handleSubmit = () => {
    // Validation
    if (!formData.firstName || !formData.lastName) {
      Alert.alert('Validation Error', 'First name and last name are required');
      return;
    }

    if (!formData.hospitalId) {
      Alert.alert('Validation Error', 'Hospital is required');
      return;
    }

    if (!formData.specialization) {
      Alert.alert('Validation Error', 'Specialization is required');
      return;
    }

    if (isNew && !formData.email) {
      Alert.alert('Validation Error', 'Email is required for new doctors');
      return;
    }

    const submitData: any = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email || undefined,
      phone: formData.phone || undefined,
      hospitalId: formData.hospitalId,
      specialization: formData.specialization,
      subSpecialty: formData.subSpecialty || undefined,
      medicalDegree: formData.medicalDegree || undefined,
      university: formData.university || undefined,
      graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : undefined,
      licenseNumber: formData.licenseNumber || undefined,
      yearsExperience: formData.yearsExperience ? parseInt(formData.yearsExperience) : undefined,
      title: formData.title || undefined,
      bio: formData.bio || undefined,
      consultationFee: formData.consultationFee ? parseFloat(formData.consultationFee) : undefined,
      maxCasesPerMonth: formData.maxCasesPerMonth ? parseInt(formData.maxCasesPerMonth) : 20,
      isFeatured: formData.isFeatured,
    };

    if (isNew && formData.password) {
      submitData.password = formData.password;
    }

    if (isNew) {
      createMutation.mutate(submitData);
    } else {
      updateMutation.mutate(submitData);
    }
  };

  if (loadingDoctor && !isNew) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading doctor...</Text>
      </View>
    );
  }

  const selectedHospital = hospitalsData?.hospitals.find((h) => h.id === formData.hospitalId);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>{isNew ? 'Create Doctor' : 'Edit Doctor'}</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.form}>
        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: spacing.s }]}>
              <Text style={styles.label}>First Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.firstName}
                onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                placeholder="First name"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={styles.label}>Last Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.lastName}
                onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                placeholder="Last name"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email {isNew && '*'}</Text>
            <TextInput
              style={styles.input}
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              placeholder="email@example.com"
              placeholderTextColor={colors.text.tertiary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              placeholder="+1234567890"
              placeholderTextColor={colors.text.tertiary}
              keyboardType="phone-pad"
            />
          </View>

          {isNew && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password (for portal access)</Text>
              <TextInput
                style={styles.input}
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                placeholder="Leave empty to skip user account"
                placeholderTextColor={colors.text.tertiary}
                secureTextEntry
              />
            </View>
          )}
        </View>

        {/* Hospital & Specialization */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hospital & Specialization</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Hospital *</Text>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => {
                Alert.alert(
                  'Select Hospital',
                  'Choose a hospital',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    ...(hospitalsData?.hospitals.map((hospital) => ({
                      text: hospital.name,
                      onPress: () => setFormData({ ...formData, hospitalId: hospital.id }),
                    })) || []),
                  ]
                );
              }}
            >
              <Text style={selectedHospital ? styles.pickerText : styles.pickerPlaceholder}>
                {selectedHospital ? selectedHospital.name : 'Select hospital'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Specialization *</Text>
            <TextInput
              style={styles.input}
              value={formData.specialization}
              onChangeText={(text) => setFormData({ ...formData, specialization: text })}
              placeholder="e.g., Cardiology, Orthopedics"
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Sub-Specialty</Text>
            <TextInput
              style={styles.input}
              value={formData.subSpecialty}
              onChangeText={(text) => setFormData({ ...formData, subSpecialty: text })}
              placeholder="Optional sub-specialty"
              placeholderTextColor={colors.text.tertiary}
            />
          </View>
        </View>

        {/* Qualifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Qualifications</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Medical Degree</Text>
            <TextInput
              style={styles.input}
              value={formData.medicalDegree}
              onChangeText={(text) => setFormData({ ...formData, medicalDegree: text })}
              placeholder="e.g., MD, MBBS, DO"
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>University</Text>
            <TextInput
              style={styles.input}
              value={formData.university}
              onChangeText={(text) => setFormData({ ...formData, university: text })}
              placeholder="University name"
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: spacing.s }]}>
              <Text style={styles.label}>Graduation Year</Text>
              <TextInput
                style={styles.input}
                value={formData.graduationYear}
                onChangeText={(text) => setFormData({ ...formData, graduationYear: text })}
                placeholder="YYYY"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={styles.label}>Years Experience</Text>
              <TextInput
                style={styles.input}
                value={formData.yearsExperience}
                onChangeText={(text) => setFormData({ ...formData, yearsExperience: text })}
                placeholder="Years"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>License Number</Text>
            <TextInput
              style={styles.input}
              value={formData.licenseNumber}
              onChangeText={(text) => setFormData({ ...formData, licenseNumber: text })}
              placeholder="Medical license number"
              placeholderTextColor={colors.text.tertiary}
            />
          </View>
        </View>

        {/* Additional Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Information</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              placeholder="e.g., Dr., Prof., Dr. Prof."
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.bio}
              onChangeText={(text) => setFormData({ ...formData, bio: text })}
              placeholder="Doctor biography"
              placeholderTextColor={colors.text.tertiary}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: spacing.s }]}>
              <Text style={styles.label}>Consultation Fee</Text>
              <TextInput
                style={styles.input}
                value={formData.consultationFee}
                onChangeText={(text) => setFormData({ ...formData, consultationFee: text })}
                placeholder="0.00"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={styles.label}>Max Cases/Month</Text>
              <TextInput
                style={styles.input}
                value={formData.maxCasesPerMonth}
                onChangeText={(text) => setFormData({ ...formData, maxCasesPerMonth: text })}
                placeholder="20"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="numeric"
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setFormData({ ...formData, isFeatured: !formData.isFeatured })}
          >
            <Ionicons
              name={formData.isFeatured ? 'checkbox' : 'square-outline'}
              size={24}
              color={formData.isFeatured ? colors.primary.DEFAULT : colors.text.tertiary}
            />
            <Text style={styles.checkboxLabel}>Featured Doctor</Text>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          {createMutation.isPending || updateMutation.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>
              {isNew ? 'Create Doctor' : 'Save Changes'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.m,
    color: colors.text.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  placeholder: {
    width: 40,
  },
  form: {
    padding: spacing.m,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  row: {
    flexDirection: 'row',
  },
  inputContainer: {
    marginBottom: spacing.m,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.m,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  picker: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.m,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  pickerText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  pickerPlaceholder: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.m,
  },
  checkboxLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginLeft: spacing.s,
  },
  submitButton: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
    padding: spacing.m,
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  },
  submitButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
  },
});
