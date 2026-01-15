/**
 * Patient App - Profile Setup Screen
 * Collect basic profile information after sign-up
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Button, Input } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '@services/api/auth';
import { useAuthStore } from '@store/authStore';

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export default function ProfileSetupScreen() {
  const params = useLocalSearchParams();
  const phone = params.phone as string;
  
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState(new Date(2000, 0, 1));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [day, setDay] = useState('1');
  const [month, setMonth] = useState('1');
  const [year, setYear] = useState('2000');
  const [gender, setGender] = useState<string>('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();
  const { setUser } = useAuthStore();

  const calculateAge = (dob: Date): number => {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleDateConfirm = () => {
    const dayNum = parseInt(day, 10);
    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);

    // Validate date
    if (isNaN(dayNum) || isNaN(monthNum) || isNaN(yearNum)) {
      Alert.alert('Invalid Date', 'Please enter valid day, month, and year');
      return;
    }

    if (dayNum < 1 || dayNum > 31 || monthNum < 1 || monthNum > 12 || yearNum < 1900 || yearNum > new Date().getFullYear()) {
      Alert.alert('Invalid Date', 'Please enter a valid date');
      return;
    }

    const newDate = new Date(yearNum, monthNum - 1, dayNum);
    if (newDate.getDate() !== dayNum || newDate.getMonth() !== monthNum - 1 || newDate.getFullYear() !== yearNum) {
      Alert.alert('Invalid Date', 'Please enter a valid date');
      return;
    }

    setDateOfBirth(newDate);
    setShowDatePicker(false);
    if (errors.dateOfBirth) {
      setErrors({ ...errors, dateOfBirth: '' });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    const age = calculateAge(dateOfBirth);
    if (age < 0 || age > 120) {
      newErrors.dateOfBirth = 'Please enter a valid date of birth';
    }

    if (!gender) {
      newErrors.gender = 'Please select your gender';
    }

    if (!country.trim()) {
      newErrors.country = 'Country is required';
    }

    if (!city.trim()) {
      newErrors.city = 'City is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Update user profile with collected information
      // In a real app, you'd call: await authService.updateProfile({ fullName, dateOfBirth, gender, country, city });
      
      // For now, navigate to terms and consent
      router.push('/(auth)/terms-consent');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="person" size={48} color="#11766e" />
          <Text style={styles.title}>Complete Your Profile</Text>
          <Text style={styles.subtitle}>Help us personalize your experience</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              if (errors.fullName) setErrors({ ...errors, fullName: '' });
            }}
            autoCapitalize="words"
            error={errors.fullName}
          />

          <View style={styles.dateContainer}>
            <Text style={styles.label}>Date of Birth</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                // Initialize date inputs with current dateOfBirth
                const currentDate = dateOfBirth;
                setDay(currentDate.getDate().toString());
                setMonth((currentDate.getMonth() + 1).toString());
                setYear(currentDate.getFullYear().toString());
                setShowDatePicker(true);
              }}
            >
              <Text style={styles.dateText}>{formatDate(dateOfBirth)}</Text>
              <Ionicons name="calendar" size={20} color="#666" />
            </TouchableOpacity>
            {errors.dateOfBirth && (
              <Text style={styles.error}>{errors.dateOfBirth}</Text>
            )}
          </View>

          <Modal
            visible={showDatePicker}
            transparent
            animationType="slide"
            onRequestClose={() => setShowDatePicker(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select Date of Birth</Text>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Ionicons name="close" size={24} color="#333" />
                  </TouchableOpacity>
                </View>

                <View style={styles.dateInputsContainer}>
                  <View style={styles.dateInputWrapper}>
                    <Text style={styles.dateInputLabel}>Day</Text>
                    <Input
                      value={day}
                      onChangeText={(text) => setDay(text.replace(/\D/g, '').slice(0, 2))}
                      keyboardType="number-pad"
                      placeholder="DD"
                      style={styles.dateInput}
                      containerStyle={styles.dateInputContainer}
                    />
                  </View>

                  <View style={styles.dateInputWrapper}>
                    <Text style={styles.dateInputLabel}>Month</Text>
                    <Input
                      value={month}
                      onChangeText={(text) => {
                        const num = text.replace(/\D/g, '');
                        const monthNum = parseInt(num, 10);
                        if (num === '' || (monthNum >= 1 && monthNum <= 12)) {
                          setMonth(num.slice(0, 2));
                        }
                      }}
                      keyboardType="number-pad"
                      placeholder="MM"
                      style={styles.dateInput}
                      containerStyle={styles.dateInputContainer}
                    />
                  </View>

                  <View style={styles.dateInputWrapper}>
                    <Text style={styles.dateInputLabel}>Year</Text>
                    <Input
                      value={year}
                      onChangeText={(text) => setYear(text.replace(/\D/g, '').slice(0, 4))}
                      keyboardType="number-pad"
                      placeholder="YYYY"
                      style={styles.dateInput}
                      containerStyle={styles.dateInputContainer}
                    />
                  </View>
                </View>

                <View style={styles.modalButtons}>
                  <Button
                    title="Cancel"
                    onPress={() => setShowDatePicker(false)}
                    variant="secondary"
                    style={styles.modalButton}
                  />
                  <Button
                    title="Confirm"
                    onPress={handleDateConfirm}
                    style={styles.modalButton}
                  />
                </View>
              </View>
            </View>
          </Modal>

          <View style={styles.genderContainer}>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.genderOptions}>
              {GENDERS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.genderOption,
                    gender === option.value && styles.genderOptionSelected,
                  ]}
                  onPress={() => {
                    setGender(option.value);
                    if (errors.gender) setErrors({ ...errors, gender: '' });
                  }}
                >
                  <Text style={[
                    styles.genderOptionText,
                    gender === option.value && styles.genderOptionTextSelected,
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.gender && (
              <Text style={styles.error}>{errors.gender}</Text>
            )}
          </View>

          <Input
            label="Country"
            placeholder="Enter your country"
            value={country}
            onChangeText={(text) => {
              setCountry(text);
              if (errors.country) setErrors({ ...errors, country: '' });
            }}
            autoCapitalize="words"
            error={errors.country}
          />

          <Input
            label="City"
            placeholder="Enter your city"
            value={city}
            onChangeText={(text) => {
              setCity(text);
              if (errors.city) setErrors({ ...errors, city: '' });
            }}
            autoCapitalize="words"
            error={errors.city}
          />

          <Button
            title={isLoading ? 'Saving...' : 'Continue'}
            onPress={handleContinue}
            disabled={isLoading}
            loading={isLoading}
            style={styles.continueButton}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#0f172a',
  },
  dateContainer: {
    marginBottom: 16,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 14,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  genderContainer: {
    marginBottom: 16,
  },
  genderOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  genderOption: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
  },
  genderOptionSelected: {
    borderColor: '#11766e',
    backgroundColor: '#f0f9f8',
  },
  genderOptionText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  genderOptionTextSelected: {
    color: '#11766e',
    fontWeight: '600',
  },
  error: {
    color: '#ff3b30',
    marginTop: 6,
    fontSize: 12,
    fontWeight: '500',
  },
  continueButton: {
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  dateInputsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  dateInputWrapper: {
    flex: 1,
  },
  dateInputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#0f172a',
  },
  dateInputContainer: {
    marginBottom: 0,
  },
  dateInput: {
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});
