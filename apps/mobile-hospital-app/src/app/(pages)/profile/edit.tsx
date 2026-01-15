/**
 * Hospital App - Edit Profile Screen
 * Enhanced with logo upload, accreditations, and specialties management
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { profileService } from '../../../services/api/profile';
import { Button } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, typography, shadows } from '../../../theme';

// Supported languages
const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ar', name: 'Arabic' },
  { code: 'zh', name: 'Chinese' },
];

// Validation functions
const validateEmail = (email: string): string | null => {
  if (!email) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Please enter a valid email address';
  return null;
};

const validatePhone = (phone: string): string | null => {
  if (!phone) return null;
  const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
  if (!phoneRegex.test(phone)) return 'Please enter a valid phone number';
  return null;
};

const validateWebsite = (website: string): string | null => {
  if (!website) return null;
  try {
    const url = new URL(website.startsWith('http') ? website : `https://${website}`);
    if (!url.hostname) return 'Please enter a valid website URL';
    return null;
  } catch {
    return 'Please enter a valid website URL';
  }
};

export default function EditProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    website: '',
    description: '',
    logo: null as string | null,
  });
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [newSpecialty, setNewSpecialty] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [newDepartment, setNewDepartment] = useState('');

  // Infrastructure state
  const [infrastructure, setInfrastructure] = useState({
    totalBeds: '',
    icuBeds: '',
    operatingTheaters: '',
  });
  const [specializedEquipment, setSpecializedEquipment] = useState<string[]>([]);
  const [newEquipment, setNewEquipment] = useState('');

  // Documents state (Accreditations & Licenses)
  const [accreditations, setAccreditations] = useState<{ name: string; url: string; expiry: string }[]>([]);
  const [licenses, setLicenses] = useState<{ name: string; url: string; expiry: string }[]>([]);
  const [newDoc, setNewDoc] = useState({ name: '', url: '', expiry: '', type: 'accreditation' as 'accreditation' | 'license' });
  const [showDocModal, setShowDocModal] = useState(false);

  // Medical Team state
  const [doctors, setDoctors] = useState<{ id: string; name: string; specialization: string }[]>([]);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [newDoctor, setNewDoctor] = useState({ name: '', specialization: '' });

  // Capability refinements
  const [facilities, setFacilities] = useState<string[]>([]);
  const [newFacility, setNewFacility] = useState('');
  const [emergencyServices, setEmergencyServices] = useState(false);

  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [descriptions, setDescriptions] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [descriptionCount, setDescriptionCount] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-profile'],
    queryFn: () => profileService.get(),
  });

  useEffect(() => {
    if (data?.profile) {
      setFormData({
        name: data.profile.name || '',
        email: data.profile.email || '',
        phone: data.profile.phone || '',
        address: data.profile.address || '',
        city: data.profile.city || '',
        country: data.profile.country || '',
        website: data.profile.website || '',
        description: data.profile.description || '',
        logo: data.profile.logo || null,
      });
      setSpecialties(data.profile.specialties || []);
      setDepartments(data.profile.departments || []);

      if (data.profile.infrastructure) {
        setInfrastructure({
          totalBeds: (data.profile.infrastructure.totalBeds || 0).toString(),
          icuBeds: (data.profile.infrastructure.icuBeds || 0).toString(),
          operatingTheaters: (data.profile.infrastructure.operatingTheaters || 0).toString(),
        });
        setSpecializedEquipment(data.profile.infrastructure.specializedEquipment || []);
      }

      if (data.profile.documents) {
        setAccreditations(data.profile.documents.accreditations || []);
        setLicenses(data.profile.documents.licenses || []);
      }

      setDoctors(data.profile.doctors || []);
      setFacilities(data.profile.facilities || []);
      setEmergencyServices(data.profile.emergencyServices ?? false);

      setLogoUri(data.profile.logo || null);
      // Initialize descriptions with existing description
      setDescriptions({ en: data.profile.description || '' });
      setDescriptionCount((data.profile.description || '').length);
    }
  }, [data]);

  // Update description count when language or description changes
  useEffect(() => {
    const currentDesc = descriptions[selectedLanguage] || '';
    setDescriptionCount(currentDesc.length);
  }, [selectedLanguage, descriptions]);

  const uploadLogoMutation = useMutation({
    mutationFn: (uri: string) => profileService.uploadLogo(uri),
    onSuccess: (response) => {
      setLogoUri(response.logo);
      setFormData({ ...formData, logo: response.logo });
      Alert.alert('Success', 'Logo uploaded successfully');
      setUploadingLogo(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to upload logo');
      setUploadingLogo(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => profileService.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-profile'] });
      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update profile');
    },
  });

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera roll permissions to upload a logo');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const uri = result.assets[0].uri;
      setUploadingLogo(true);
      uploadLogoMutation.mutate(uri);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick image');
      setUploadingLogo(false);
    }
  };

  const addSpecialty = () => {
    if (newSpecialty.trim()) {
      setSpecialties([...specialties, newSpecialty.trim()]);
      setNewSpecialty('');
    }
  };

  const removeSpecialty = (index: number) => {
    setSpecialties(specialties.filter((_, i) => i !== index));
  };

  const addDepartment = () => {
    if (newDepartment.trim()) {
      setDepartments([...departments, newDepartment.trim()]);
      setNewDepartment('');
    }
  };

  const removeDepartment = (index: number) => {
    setDepartments(departments.filter((_, i) => i !== index));
  };

  const addEquipment = () => {
    if (newEquipment.trim()) {
      setSpecializedEquipment([...specializedEquipment, newEquipment.trim()]);
      setNewEquipment('');
    }
  };

  const removeEquipment = (index: number) => {
    setSpecializedEquipment(specializedEquipment.filter((_, i) => i !== index));
  };

  const addDocument = () => {
    if (newDoc.name.trim()) {
      const doc = {
        name: newDoc.name.trim(),
        url: newDoc.url.trim() || 'https://example.com/placeholder.pdf',
        expiry: newDoc.expiry.trim() || new Date(Date.now() + 31536000000).toISOString().split('T')[0]
      };

      if (newDoc.type === 'accreditation') {
        setAccreditations([...accreditations, doc]);
      } else {
        setLicenses([...licenses, doc]);
      }

      setNewDoc({ name: '', url: '', expiry: '', type: 'accreditation' });
      setShowDocModal(false);
    }
  };

  const removeDocument = (type: 'accreditation' | 'license', index: number) => {
    if (type === 'accreditation') {
      setAccreditations(accreditations.filter((_, i) => i !== index));
    } else {
      setLicenses(licenses.filter((_, i) => i !== index));
    }
  };

  const addDoctorHighlight = () => {
    if (newDoctor.name.trim() && newDoctor.specialization.trim()) {
      setDoctors([...doctors, {
        id: `temp-${Date.now()}`,
        name: newDoctor.name.trim(),
        specialization: newDoctor.specialization.trim()
      }]);
      setNewDoctor({ name: '', specialization: '' });
      setShowDoctorModal(false);
    }
  };

  const removeDoctorHighlight = (index: number) => {
    setDoctors(doctors.filter((_, i) => i !== index));
  };

  const addFacility = () => {
    if (newFacility.trim()) {
      setFacilities([...facilities, newFacility.trim()]);
      setNewFacility('');
    }
  };

  const removeFacility = (index: number) => {
    setFacilities(facilities.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Hospital name is required';
    }

    const emailError = validateEmail(formData.email);
    if (emailError) {
      newErrors.email = emailError;
    }

    const phoneError = validatePhone(formData.phone);
    if (phoneError) {
      newErrors.phone = phoneError;
    }

    const websiteError = validateWebsite(formData.website);
    if (websiteError) {
      newErrors.website = websiteError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handleDescriptionChange = (value: string) => {
    setDescriptions({ ...descriptions, [selectedLanguage]: value });
    setDescriptionCount(value.length);
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form');
      return;
    }

    // Use the description for the selected language, fallback to English
    const description = descriptions[selectedLanguage] || descriptions.en || formData.description;

    updateMutation.mutate({
      ...formData,
      description,
      specialties,
      departments,
      infrastructure: {
        totalBeds: parseInt(infrastructure.totalBeds) || 0,
        icuBeds: parseInt(infrastructure.icuBeds) || 0,
        operatingTheaters: parseInt(infrastructure.operatingTheaters) || 0,
        specializedEquipment,
      },
      documents: {
        accreditations,
        licenses,
      },
      doctors,
      facilities,
      emergencyServices,
    });
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loading}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Edit Hospital Profile</Text>
        <Text style={styles.description}>
          Update your hospital information
        </Text>

        <View style={styles.form}>
          {/* Logo Upload Section */}
          <View style={styles.logoSection}>
            <Text style={styles.sectionLabel}>Hospital Logo</Text>
            <View style={styles.logoContainer}>
              {logoUri ? (
                <Image source={{ uri: logoUri }} style={styles.logoImage} />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Ionicons name="business" size={48} color={colors.text.secondary} />
                </View>
              )}
              <TouchableOpacity
                style={styles.uploadButton}
                onPress={pickImage}
                disabled={uploadingLogo}
              >
                {uploadingLogo ? (
                  <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
                ) : (
                  <>
                    <Ionicons name="camera-outline" size={20} color={colors.primary.DEFAULT} />
                    <Text style={styles.uploadButtonText}>
                      {logoUri ? 'Change Logo' : 'Upload Logo'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Hospital Details */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Hospital Details</Text>
            <View>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Hospital Name *"
                value={formData.name}
                onChangeText={(text) => handleFieldChange('name', text)}
                placeholderTextColor={colors.text.tertiary}
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>
            <View>
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="Email *"
                value={formData.email}
                onChangeText={(text) => handleFieldChange('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor={colors.text.tertiary}
              />
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            {/* Enhanced Description with Multi-language Support */}
            <View>
              <View style={styles.descriptionHeader}>
                <Text style={styles.descriptionLabel}>Description</Text>
                <TouchableOpacity
                  style={styles.languageSelector}
                  onPress={() => setShowLanguageModal(true)}
                >
                  <Ionicons name="language" size={16} color={colors.primary.DEFAULT} />
                  <Text style={styles.languageText}>
                    {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name || 'English'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>
              <TextInput
                style={[styles.input, styles.textArea, errors.description && styles.inputError]}
                placeholder={`Hospital description in ${SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name}...`}
                value={descriptions[selectedLanguage] || ''}
                onChangeText={handleDescriptionChange}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                placeholderTextColor={colors.text.tertiary}
                maxLength={2000}
              />
              <View style={styles.descriptionFooter}>
                <Text style={styles.characterCount}>
                  {descriptionCount} / 2000 characters
                </Text>
                {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
              </View>
            </View>
          </View>

          {/* Contact Information */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Contact Information</Text>
            <View>
              <TextInput
                style={[styles.input, errors.phone && styles.inputError]}
                placeholder="Phone"
                value={formData.phone}
                onChangeText={(text) => handleFieldChange('phone', text)}
                keyboardType="phone-pad"
                placeholderTextColor={colors.text.tertiary}
              />
              {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
            </View>
            <TextInput
              style={styles.input}
              placeholder="Address"
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
              placeholderTextColor={colors.text.tertiary}
            />
            <TextInput
              style={styles.input}
              placeholder="City"
              value={formData.city}
              onChangeText={(text) => setFormData({ ...formData, city: text })}
              placeholderTextColor={colors.text.tertiary}
            />
            <TextInput
              style={styles.input}
              placeholder="Country"
              value={formData.country}
              onChangeText={(text) => setFormData({ ...formData, country: text })}
              placeholderTextColor={colors.text.tertiary}
            />
            <View>
              <TextInput
                style={[styles.input, errors.website && styles.inputError]}
                placeholder="Website"
                value={formData.website}
                onChangeText={(text) => handleFieldChange('website', text)}
                keyboardType="url"
                autoCapitalize="none"
                placeholderTextColor={colors.text.tertiary}
              />
              {errors.website && <Text style={styles.errorText}>{errors.website}</Text>}
            </View>
          </View>

          {/* Specialties & Departments */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Departments & Specialties</Text>

            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>Medical Departments</Text>
              <View style={styles.tagsContainer}>
                {departments.map((dept, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{dept}</Text>
                    <TouchableOpacity onPress={() => removeDepartment(index)}>
                      <Ionicons name="close-circle" size={18} color={colors.status.error} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={styles.addItemInput}
                  placeholder="e.g. Cardiology, Oncology"
                  value={newDepartment}
                  onChangeText={setNewDepartment}
                  onSubmitEditing={addDepartment}
                  placeholderTextColor={colors.text.tertiary}
                />
                <TouchableOpacity style={styles.addButton} onPress={addDepartment}>
                  <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>Specialized Services</Text>
              <View style={styles.tagsContainer}>
                {specialties.map((specialty, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{specialty}</Text>
                    <TouchableOpacity onPress={() => removeSpecialty(index)}>
                      <Ionicons name="close-circle" size={18} color={colors.status.error} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={styles.addItemInput}
                  placeholder="e.g. Robotic Surgery, IVF"
                  value={newSpecialty}
                  onChangeText={setNewSpecialty}
                  onSubmitEditing={addSpecialty}
                  placeholderTextColor={colors.text.tertiary}
                />
                <TouchableOpacity style={styles.addButton} onPress={addSpecialty}>
                  <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Infrastructure & Capability */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Infrastructure & Capability</Text>
            <View style={styles.infraFormGrid}>
              <View style={styles.infraField}>
                <Text style={styles.fieldLabel}>Total Beds</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={infrastructure.totalBeds}
                  onChangeText={(text) => setInfrastructure({ ...infrastructure, totalBeds: text })}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.infraField}>
                <Text style={styles.fieldLabel}>ICU Beds</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={infrastructure.icuBeds}
                  onChangeText={(text) => setInfrastructure({ ...infrastructure, icuBeds: text })}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.infraField}>
                <Text style={styles.fieldLabel}>OTs</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={infrastructure.operatingTheaters}
                  onChangeText={(text) => setInfrastructure({ ...infrastructure, operatingTheaters: text })}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>Specialized Equipment</Text>
              <View style={styles.tagsContainer}>
                {specializedEquipment.map((equip, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{equip}</Text>
                    <TouchableOpacity onPress={() => removeEquipment(index)}>
                      <Ionicons name="close-circle" size={18} color={colors.status.error} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={styles.addItemInput}
                  placeholder="e.g. MRI 3T, Da Vinci Robot"
                  value={newEquipment}
                  onChangeText={setNewEquipment}
                  onSubmitEditing={addEquipment}
                  placeholderTextColor={colors.text.tertiary}
                />
                <TouchableOpacity style={styles.addButton} onPress={addEquipment}>
                  <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Accreditations & Licenses */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>Quality & Licenses</Text>
              <TouchableOpacity
                style={styles.addIconButton}
                onPress={() => {
                  setNewDoc({ ...newDoc, type: 'accreditation' });
                  setShowDocModal(true);
                }}
              >
                <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
                <Text style={styles.addIconButtonText}>Add New</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.docList}>
              {accreditations.length > 0 && <Text style={styles.docTypeLabel}>Accreditations</Text>}
              {accreditations.map((doc, index) => (
                <View key={`acc-${index}`} style={styles.docItem}>
                  <View style={styles.docIcon}>
                    <Ionicons name="shield-checkmark" size={24} color={colors.primary.DEFAULT} />
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docName}>{doc.name}</Text>
                    <Text style={styles.docExpiry}>Expires: {doc.expiry}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeDocument('accreditation', index)}>
                    <Ionicons name="trash-outline" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              ))}

              {licenses.length > 0 && <Text style={styles.docTypeLabel}>Licenses</Text>}
              {licenses.map((doc, index) => (
                <View key={`lic-${index}`} style={styles.docItem}>
                  <View style={styles.docIcon}>
                    <Ionicons name="document-text" size={24} color={colors.primary.DEFAULT} />
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docName}>{doc.name}</Text>
                    <Text style={styles.docExpiry}>Expires: {doc.expiry}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeDocument('license', index)}>
                    <Ionicons name="trash-outline" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              ))}

              {accreditations.length === 0 && licenses.length === 0 && (
                <View style={styles.emptyDocs}>
                  <Text style={styles.emptyDocsText}>No documents added yet.</Text>
                </View>
              )}
            </View>
          </View>
          {/* Additional Capabilities */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Additional Capabilities</Text>

            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Ionicons name="flash-outline" size={24} color={colors.primary.DEFAULT} />
                <View>
                  <Text style={styles.toggleTitle}>24/7 Emergency Services</Text>
                  <Text style={styles.toggleSubtitle}>Hospital has a dedicated ER unit</Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.toggle, emergencyServices && styles.toggleActive]}
                onPress={() => setEmergencyServices(!emergencyServices)}
              >
                <View style={[styles.toggleSwitch, emergencyServices && styles.toggleSwitchActive]} />
              </TouchableOpacity>
            </View>

            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>On-Site Facilities</Text>
              <View style={styles.tagsContainer}>
                {facilities.map((facility, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{facility}</Text>
                    <TouchableOpacity onPress={() => removeFacility(index)}>
                      <Ionicons name="close-circle" size={18} color={colors.status.error} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <View style={styles.addItemContainer}>
                <TextInput
                  style={styles.addItemInput}
                  placeholder="e.g. Pharmacy, ATM, Cafeteria"
                  value={newFacility}
                  onChangeText={setNewFacility}
                  onSubmitEditing={addFacility}
                  placeholderTextColor={colors.text.tertiary}
                />
                <TouchableOpacity style={styles.addButton} onPress={addFacility}>
                  <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Medical Team Highlights */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>Medical Team Highlights</Text>
              <TouchableOpacity
                style={styles.addIconButton}
                onPress={() => setShowDoctorModal(true)}
              >
                <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
                <Text style={styles.addIconButtonText}>Add Highlight</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.docList}>
              {doctors.map((doctor, index) => (
                <View key={doctor.id} style={styles.docItem}>
                  <View style={styles.docIcon}>
                    <Ionicons name="person" size={24} color={colors.primary.DEFAULT} />
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docName}>{doctor.name}</Text>
                    <Text style={styles.docExpiry}>{doctor.specialization}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeDoctorHighlight(index)}>
                    <Ionicons name="trash-outline" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              ))}

              {doctors.length === 0 && (
                <View style={styles.emptyDocs}>
                  <Text style={styles.emptyDocsText}>No doctors highlighted yet.</Text>
                </View>
              )}
            </View>
          </View>

          <Button
            title={updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            onPress={handleSubmit}
            disabled={updateMutation.isPending || data?.profile?.approvalStatus === 'PENDING'}
            loading={updateMutation.isPending}
          />
          {data?.profile?.approvalStatus === 'PENDING' && (
            <Text style={styles.statusLockText}>
              Updates are restricted while a review is pending.
            </Text>
          )}
        </View>
      </View>

      {/* Document Selection Modal */}
      <Modal
        visible={showDocModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDocModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Document</Text>
              <TouchableOpacity onPress={() => setShowDocModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[styles.typeOption, newDoc.type === 'accreditation' && styles.typeOptionSelected]}
                  onPress={() => setNewDoc({ ...newDoc, type: 'accreditation' })}
                >
                  <Text style={[styles.typeText, newDoc.type === 'accreditation' && styles.typeTextSelected]}>Accreditation</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeOption, newDoc.type === 'license' && styles.typeOptionSelected]}
                  onPress={() => setNewDoc({ ...newDoc, type: 'license' })}
                >
                  <Text style={[styles.typeText, newDoc.type === 'license' && styles.typeTextSelected]}>License</Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Document Name (e.g. JCI Accreditation)"
                value={newDoc.name}
                onChangeText={(text) => setNewDoc({ ...newDoc, name: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Expiry Date (YYYY-MM-DD)"
                value={newDoc.expiry}
                onChangeText={(text) => setNewDoc({ ...newDoc, expiry: text })}
              />

              <Button
                title="Add Document"
                onPress={addDocument}
                disabled={!newDoc.name}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Doctor Highlight Modal */}
      <Modal
        visible={showDoctorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDoctorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Highlight Doctor</Text>
              <TouchableOpacity onPress={() => setShowDoctorModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <TextInput
                style={styles.input}
                placeholder="Doctor Full Name"
                value={newDoctor.name}
                onChangeText={(text) => setNewDoctor({ ...newDoctor, name: text })}
              />
              <TextInput
                style={styles.input}
                placeholder="Specialization (e.g. Lead Cardiologist)"
                value={newDoctor.specialization}
                onChangeText={(text) => setNewDoctor({ ...newDoctor, specialization: text })}
              />

              <Button
                title="Add Highlight"
                onPress={addDoctorHighlight}
                disabled={!newDoctor.name || !newDoctor.specialization}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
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
            <ScrollView style={styles.modalBody}>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageOption,
                    selectedLanguage === lang.code && styles.languageOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedLanguage(lang.code);
                    setShowLanguageModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.languageOptionText,
                      selectedLanguage === lang.code && styles.languageOptionTextSelected,
                    ]}
                  >
                    {lang.name}
                  </Text>
                  {selectedLanguage === lang.code && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    gap: spacing.base,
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
  logoSection: {
    marginBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  logoContainer: {
    alignItems: 'center',
    gap: spacing.base,
  },
  logoImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary.subtle,
  },
  logoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary.subtle,
    borderRadius: 8,
  },
  uploadButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary.subtle,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  tagText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  addItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  addItemInput: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  addButton: {
    padding: spacing.sm,
  },
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  descriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  descriptionLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  languageText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  descriptionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  characterCount: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  inputError: {
    borderColor: colors.status.error,
  },
  errorText: {
    fontSize: typography.fontSize.xs,
    color: colors.status.error,
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.base,
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  languageOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  languageOptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  languageOptionTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  subSection: {
    marginBottom: spacing.base,
  },
  subSectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infraFormGrid: {
    flexDirection: 'row',
    gap: spacing.base,
    marginBottom: spacing.base,
  },
  infraField: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  addIconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  addIconButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  docList: {
    gap: spacing.sm,
  },
  docTypeLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    gap: spacing.base,
  },
  docIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  docInfo: {
    flex: 1,
  },
  docName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  docExpiry: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  emptyDocs: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  emptyDocsText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: 10,
    padding: 4,
    marginBottom: spacing.base,
  },
  typeOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: 8,
  },
  typeOptionSelected: {
    backgroundColor: colors.background.primary,
    ...shadows.sm,
  },
  typeText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  typeTextSelected: {
    color: colors.primary.DEFAULT,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.l,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  toggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    flex: 1,
  },
  toggleTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  toggleSubtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.gray[300],
    padding: 2,
  },
  toggleActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  toggleSwitch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    ...shadows.sm,
  },
  toggleSwitchActive: {
    transform: [{ translateX: 22 }],
  },
  statusLockText: {
    textAlign: 'center',
    color: colors.status.warning,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    marginTop: spacing.base,
  },
});
