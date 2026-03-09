/**
 * Hospital App - Edit Patient Profile Screen
 */

import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, ActivityIndicator, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientProfileService, UpdatePatientProfileData } from '../../../../../services/api/patient-profile';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../../../theme';
import { PremiumCard } from '../../../../../components/PremiumCard';
import { PremiumButton } from '../../../../../components/PremiumButton';
import { useState, useEffect } from 'react';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'hi', name: 'Hindi' },
  { code: 'th', name: 'Thai' },
];

const TIME_ZONES = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'EST (Eastern Standard Time)' },
  { value: 'America/Chicago', label: 'CST (Central Standard Time)' },
  { value: 'America/Denver', label: 'MST (Mountain Standard Time)' },
  { value: 'America/Los_Angeles', label: 'PST (Pacific Standard Time)' },
  { value: 'Europe/London', label: 'GMT (Greenwich Mean Time)' },
  { value: 'Europe/Paris', label: 'CET (Central European Time)' },
  { value: 'Asia/Dubai', label: 'GST (Gulf Standard Time)' },
  { value: 'Asia/Kolkata', label: 'IST (Indian Standard Time)' },
  { value: 'Asia/Bangkok', label: 'ICT (Indochina Time)' },
  { value: 'Asia/Singapore', label: 'SGT (Singapore Time)' },
  { value: 'Asia/Tokyo', label: 'JST (Japan Standard Time)' },
  { value: 'Australia/Sydney', label: 'AEST (Australian Eastern Standard Time)' },
];

export default function EditPatientProfileScreen() {
  const { id, patientId } = useLocalSearchParams<{ id: string; patientId?: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<UpdatePatientProfileData>({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: undefined,
    country: '',
    address: '',
    city: '',
    postalCode: '',
    emergencyContact: undefined,
    passportDetails: undefined,
    preferredLanguage: undefined,
    timeZone: undefined,
  });

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showTimeZoneModal, setShowTimeZoneModal] = useState(false);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [showEmergencyContactModal, setShowEmergencyContactModal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ['patient-profile', id, patientId],
    queryFn: () => {
      if (patientId) {
        return patientProfileService.getByPatientId(patientId);
      }
      return patientProfileService.getByCaseId(id!);
    },
  });

  useEffect(() => {
    if (data?.profile) {
      const profile = data.profile;
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        dateOfBirth: profile.dateOfBirth || '',
        gender: profile.gender,
        country: profile.country || '',
        address: profile.address || '',
        city: profile.city || '',
        postalCode: profile.postalCode || '',
        emergencyContact: profile.emergencyContact,
        passportDetails: profile.passportDetails,
        preferredLanguage: profile.preferredLanguage,
        timeZone: profile.timeZone,
      });
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (updateData: UpdatePatientProfileData) => {
      const patientIdToUse = patientId || data?.profile?.id;
      if (!patientIdToUse) {
        throw new Error('Patient ID is required');
      }
      return patientProfileService.update(patientIdToUse, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-profile', id, patientId] });
      Alert.alert('Success', 'Patient profile updated successfully');
      router.back();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update patient profile');
    },
  });

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Name is required';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    const updateData: UpdatePatientProfileData = {
      ...formData,
      emergencyContact: formData.emergencyContact?.name ? formData.emergencyContact : undefined,
      passportDetails: formData.passportDetails?.number ? formData.passportDetails : undefined,
    };

    updateMutation.mutate(updateData);
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
          <Text style={styles.loadingText}>Loading patient profile...</Text>
        </View>
      </View>
    );
  }

  const selectedLanguage = LANGUAGES.find(l => l.code === formData.preferredLanguage);
  const selectedTimeZone = TIME_ZONES.find(tz => tz.value === formData.timeZone);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Patient Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Personal Information */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionTitleContainer}>
            <View style={styles.sectionIconContainer}>
              <Ionicons name="person" size={20} color={colors.primary.DEFAULT} />
            </View>
            <Text style={styles.sectionTitle}>Personal Information</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputWithIcon, errors.name && styles.inputError]}
                value={formData.name}
                onChangeText={(text) => {
                  setFormData({ ...formData, name: text });
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                placeholder="Enter full name"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
            {errors.name && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={16} color={colors.status.error} />
                <Text style={styles.errorText}>{errors.name}</Text>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputWithIcon, errors.email && styles.inputError]}
                value={formData.email}
                onChangeText={(text) => {
                  setFormData({ ...formData, email: text });
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                placeholder="Enter email address"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {errors.email && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={16} color={colors.status.error} />
                <Text style={styles.errorText}>{errors.email}</Text>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="call-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputWithIcon, errors.phone && styles.inputError]}
                value={formData.phone}
                onChangeText={(text) => {
                  setFormData({ ...formData, phone: text });
                  if (errors.phone) setErrors({ ...errors, phone: '' });
                }}
                placeholder="Enter phone number"
                placeholderTextColor={colors.text.tertiary}
                keyboardType="phone-pad"
              />
            </View>
            {errors.phone && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={16} color={colors.status.error} />
                <Text style={styles.errorText}>{errors.phone}</Text>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="calendar-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputWithIcon]}
                value={formData.dateOfBirth}
                onChangeText={(text) => setFormData({ ...formData, dateOfBirth: text })}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.radioGroup}>
              {(['M', 'F', 'O'] as const).map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={[
                    styles.radioOption,
                    formData.gender === gender && styles.radioOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, gender })}
                >
                  {formData.gender === gender && (
                    <Ionicons name="checkmark-circle" size={18} color={colors.primary.DEFAULT} />
                  )}
                  <Text
                    style={[
                      styles.radioText,
                      formData.gender === gender && styles.radioTextSelected,
                    ]}
                  >
                    {gender === 'M' ? 'Male' : gender === 'F' ? 'Female' : 'Other'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Country</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="globe-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputWithIcon]}
                value={formData.country}
                onChangeText={(text) => setFormData({ ...formData, country: text })}
                placeholder="Enter country"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <Ionicons name="location-outline" size={20} color={colors.text.tertiary} style={[styles.inputIcon, styles.textAreaIcon]} />
              <TextInput
                style={[styles.input, styles.inputWithIcon, styles.textArea]}
                value={formData.address}
                onChangeText={(text) => setFormData({ ...formData, address: text })}
                placeholder="Enter street address"
                placeholderTextColor={colors.text.tertiary}
                multiline
                numberOfLines={2}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: spacing.sm }]}>
              <Text style={styles.label}>City</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="business-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  value={formData.city}
                  onChangeText={(text) => setFormData({ ...formData, city: text })}
                  placeholder="Enter city"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Postal Code</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  value={formData.postalCode}
                  onChangeText={(text) => setFormData({ ...formData, postalCode: text })}
                  placeholder="Enter postal code"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
            </View>
          </View>
        </PremiumCard>

        {/* Emergency Contact */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <View style={styles.sectionIconContainer}>
                <Ionicons name="call" size={20} color={colors.status.error} />
              </View>
              <Text style={styles.sectionTitle}>Emergency Contact</Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowEmergencyContactModal(true)}
              style={styles.addButton}
            >
              <Ionicons
                name={formData.emergencyContact ? 'create-outline' : 'add-circle-outline'}
                size={20}
                color={colors.primary.DEFAULT}
              />
              <Text style={styles.addButtonText}>
                {formData.emergencyContact ? 'Edit' : 'Add'}
              </Text>
            </TouchableOpacity>
          </View>
          {formData.emergencyContact ? (
            <View style={styles.infoContainer}>
              <View style={styles.infoRow}>
                <Ionicons name="person" size={18} color={colors.primary.DEFAULT} />
                <Text style={styles.infoText}>
                  {formData.emergencyContact.name} ({formData.emergencyContact.relationship})
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="call" size={18} color={colors.primary.DEFAULT} />
                <Text style={styles.infoText}>{formData.emergencyContact.phone}</Text>
              </View>
              {formData.emergencyContact.email && (
                <View style={styles.infoRow}>
                  <Ionicons name="mail" size={18} color={colors.primary.DEFAULT} />
                  <Text style={styles.infoText}>{formData.emergencyContact.email}</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="person-add-outline" size={32} color={colors.text.tertiary} />
              <Text style={styles.placeholderText}>No emergency contact added</Text>
            </View>
          )}
        </PremiumCard>

        {/* Passport Details */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <View style={styles.sectionIconContainer}>
                <Ionicons name="document-text" size={20} color={colors.secondary.DEFAULT} />
              </View>
              <Text style={styles.sectionTitle}>Passport Details (Optional)</Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowPassportModal(true)}
              style={styles.addButton}
            >
              <Ionicons
                name={formData.passportDetails ? 'create-outline' : 'add-circle-outline'}
                size={20}
                color={colors.primary.DEFAULT}
              />
              <Text style={styles.addButtonText}>
                {formData.passportDetails ? 'Edit' : 'Add'}
              </Text>
            </TouchableOpacity>
          </View>
          {formData.passportDetails ? (
            <View style={styles.infoContainer}>
              <View style={styles.infoRow}>
                <Ionicons name="document" size={18} color={colors.secondary.DEFAULT} />
                <Text style={styles.infoText}>
                  Passport: {formData.passportDetails.number}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="calendar" size={18} color={colors.secondary.DEFAULT} />
                <Text style={styles.infoText}>
                  Expires: {new Date(formData.passportDetails.expiryDate).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="globe" size={18} color={colors.secondary.DEFAULT} />
                <Text style={styles.infoText}>
                  Issuing Country: {formData.passportDetails.issuingCountry}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="document-outline" size={32} color={colors.text.tertiary} />
              <Text style={styles.placeholderText}>No passport details added</Text>
            </View>
          )}
        </PremiumCard>

        {/* Preferences */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionTitleContainer}>
            <View style={styles.sectionIconContainer}>
              <Ionicons name="settings-outline" size={20} color={colors.text.tertiary} />
            </View>
            <Text style={styles.sectionTitle}>Preferences</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Preferred Language</Text>
            <TouchableOpacity
              style={styles.selectButton}
              onPress={() => setShowLanguageModal(true)}
            >
              <Ionicons name="language-outline" size={20} color={colors.text.tertiary} style={styles.selectIcon} />
              <Text style={[styles.selectButtonText, !selectedLanguage && styles.placeholder]}>
                {selectedLanguage ? selectedLanguage.name : 'Select language'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Time Zone</Text>
            <TouchableOpacity
              style={styles.selectButton}
              onPress={() => setShowTimeZoneModal(true)}
            >
              <Ionicons name="time-outline" size={20} color={colors.text.tertiary} style={styles.selectIcon} />
              <Text style={[styles.selectButtonText, !selectedTimeZone && styles.placeholder]}>
                {selectedTimeZone ? selectedTimeZone.label : 'Select time zone'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>
        </PremiumCard>

        <PremiumButton
          title="Save Changes"
          onPress={handleSave}
          loading={updateMutation.isPending}
          style={styles.saveButton}
        />
      </ScrollView>

      {/* Language Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {LANGUAGES.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.modalOption,
                    formData.preferredLanguage === lang.code && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setFormData({ ...formData, preferredLanguage: lang.code });
                    setShowLanguageModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      formData.preferredLanguage === lang.code && styles.modalOptionTextSelected,
                    ]}
                  >
                    {lang.name}
                  </Text>
                  {formData.preferredLanguage === lang.code && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Time Zone Modal */}
      <Modal
        visible={showTimeZoneModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTimeZoneModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Time Zone</Text>
              <TouchableOpacity onPress={() => setShowTimeZoneModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {TIME_ZONES.map((tz) => (
                <TouchableOpacity
                  key={tz.value}
                  style={[
                    styles.modalOption,
                    formData.timeZone === tz.value && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setFormData({ ...formData, timeZone: tz.value });
                    setShowTimeZoneModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      formData.timeZone === tz.value && styles.modalOptionTextSelected,
                    ]}
                  >
                    {tz.label}
                  </Text>
                  {formData.timeZone === tz.value && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Emergency Contact Modal */}
      <Modal
        visible={showEmergencyContactModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEmergencyContactModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Emergency Contact</Text>
              <TouchableOpacity onPress={() => setShowEmergencyContactModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.emergencyContact?.name || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      emergencyContact: {
                        ...formData.emergencyContact,
                        name: text,
                        relationship: formData.emergencyContact?.relationship || '',
                        phone: formData.emergencyContact?.phone || '',
                      } as any,
                    })
                  }
                  placeholder="Enter name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Relationship *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.emergencyContact?.relationship || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      emergencyContact: {
                        ...formData.emergencyContact,
                        relationship: text,
                        name: formData.emergencyContact?.name || '',
                        phone: formData.emergencyContact?.phone || '',
                      } as any,
                    })
                  }
                  placeholder="e.g., Spouse, Parent, Sibling"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.emergencyContact?.phone || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      emergencyContact: {
                        ...formData.emergencyContact,
                        phone: text,
                        name: formData.emergencyContact?.name || '',
                        relationship: formData.emergencyContact?.relationship || '',
                      } as any,
                    })
                  }
                  placeholder="Enter phone number"
                  placeholderTextColor={colors.text.tertiary}
                  keyboardType="phone-pad"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={formData.emergencyContact?.email || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      emergencyContact: {
                        ...formData.emergencyContact,
                        email: text,
                        name: formData.emergencyContact?.name || '',
                        relationship: formData.emergencyContact?.relationship || '',
                        phone: formData.emergencyContact?.phone || '',
                      } as any,
                    })
                  }
                  placeholder="Enter email (optional)"
                  placeholderTextColor={colors.text.tertiary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              <PremiumButton
                title="Save"
                onPress={() => setShowEmergencyContactModal(false)}
                style={styles.modalSaveButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Passport Modal */}
      <Modal
        visible={showPassportModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPassportModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Passport Details</Text>
              <TouchableOpacity onPress={() => setShowPassportModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Passport Number *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.passportDetails?.number || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      passportDetails: {
                        ...formData.passportDetails,
                        number: text,
                        expiryDate: formData.passportDetails?.expiryDate || '',
                        issuingCountry: formData.passportDetails?.issuingCountry || '',
                      } as any,
                    })
                  }
                  placeholder="Enter passport number"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Expiry Date *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.passportDetails?.expiryDate || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      passportDetails: {
                        ...formData.passportDetails,
                        expiryDate: text,
                        number: formData.passportDetails?.number || '',
                        issuingCountry: formData.passportDetails?.issuingCountry || '',
                      } as any,
                    })
                  }
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Issuing Country *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.passportDetails?.issuingCountry || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      passportDetails: {
                        ...formData.passportDetails,
                        issuingCountry: text,
                        number: formData.passportDetails?.number || '',
                        expiryDate: formData.passportDetails?.expiryDate || '',
                      } as any,
                    })
                  }
                  placeholder="Enter issuing country"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <PremiumButton
                title="Save"
                onPress={() => setShowPassportModal(false)}
                style={styles.modalSaveButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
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
    backgroundColor: colors.background.secondary,
    padding: spacing.xl,
  },
  loadingContainer: {
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.base,
  },
  sectionCard: {
    marginBottom: spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  textAreaContainer: {
    alignItems: 'flex-start',
    paddingTop: spacing.sm,
  },
  textAreaIcon: {
    marginTop: spacing.xs,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: 0,
  },
  inputWithIcon: {
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  inputError: {
    borderColor: colors.status.error,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  errorText: {
    fontSize: typography.fontSize.sm,
    color: colors.status.error,
    flex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  radioGroup: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  radioOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.border.DEFAULT,
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  radioOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
    borderWidth: 2,
  },
  radioText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  radioTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selectIcon: {
    marginRight: spacing.sm,
  },
  selectButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  placeholder: {
    color: colors.text.tertiary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    backgroundColor: colors.primary.subtle,
  },
  addButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  infoContainer: {
    marginTop: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  infoText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  placeholderText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  saveButton: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: spacing.xl,
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalScrollView: {
    maxHeight: 400,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalOptionSelected: {
    backgroundColor: colors.primary.subtle,
  },
  modalOptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  modalOptionTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  modalSaveButton: {
    margin: spacing.lg,
  },
});
