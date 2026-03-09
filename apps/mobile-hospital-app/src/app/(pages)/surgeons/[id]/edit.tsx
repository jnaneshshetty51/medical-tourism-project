/**
 * Hospital App - Edit Surgeon Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surgeonsService } from '../../../../services/api/surgeons';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function EditSurgeonScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    qualifications: '',
    experience: '',
    email: '',
    phone: '',
    licenseNumber: '',
    bio: '',
    languages: [] as string[],
    workingDays: [] as string[],
    workingHoursStart: '',
    workingHoursEnd: '',
    isActive: true,
  });
  const [languageInput, setLanguageInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-surgeon', id],
    queryFn: () => surgeonsService.getById(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (data?.surgeon) {
      const surgeon = data.surgeon;
      setFormData({
        name: surgeon.name || '',
        specialization: surgeon.specialization || '',
        qualifications: surgeon.qualifications || '',
        experience: surgeon.experience?.toString() || '',
        email: surgeon.email || '',
        phone: surgeon.phone || '',
        licenseNumber: (surgeon as any).licenseNumber || '',
        bio: (surgeon as any).bio || '',
        languages: surgeon.languages || [],
        workingDays: surgeon.workingDays || [],
        workingHoursStart: (surgeon as any).workingHours?.start || '',
        workingHoursEnd: (surgeon as any).workingHours?.end || '',
        isActive: surgeon.isActive ?? true,
      });
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => surgeonsService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-surgeon', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-surgeons'] });
      Alert.alert('Success', 'Surgeon profile updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update surgeon profile');
    },
  });

  const handleSave = () => {
    if (!formData.name || !formData.specialization) {
      Alert.alert('Validation Error', 'Name and specialization are required');
      return;
    }

    const updateData: any = {
      name: formData.name,
      specialization: formData.specialization,
      qualifications: formData.qualifications || null,
      experience: formData.experience ? parseInt(formData.experience) : null,
      email: formData.email || null,
      phone: formData.phone || null,
      licenseNumber: formData.licenseNumber || null,
      bio: formData.bio || null,
      languages: formData.languages,
      workingDays: formData.workingDays,
      workingHours: formData.workingHoursStart && formData.workingHoursEnd
        ? { start: formData.workingHoursStart, end: formData.workingHoursEnd }
        : null,
      isActive: formData.isActive,
    };

    updateMutation.mutate(updateData);
  };

  const addLanguage = () => {
    if (languageInput.trim() && !formData.languages.includes(languageInput.trim())) {
      setFormData({
        ...formData,
        languages: [...formData.languages, languageInput.trim()],
      });
      setLanguageInput('');
    }
  };

  const removeLanguage = (lang: string) => {
    setFormData({
      ...formData,
      languages: formData.languages.filter((l) => l !== lang),
    });
  };

  const toggleWorkingDay = (day: string) => {
    if (formData.workingDays.includes(day)) {
      setFormData({
        ...formData,
        workingDays: formData.workingDays.filter((d) => d !== day),
      });
    } else {
      setFormData({
        ...formData,
        workingDays: [...formData.workingDays, day],
      });
    }
  };

  const daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Surgeon</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter surgeon name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Specialization *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., CARDIOLOGY, ORTHOPEDIC"
            value={formData.specialization}
            onChangeText={(text) => setFormData({ ...formData, specialization: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Qualifications</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., MD, MBBS, MS"
            value={formData.qualifications}
            onChangeText={(text) => setFormData({ ...formData, qualifications: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Experience (Years)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter years of experience"
            value={formData.experience}
            onChangeText={(text) => setFormData({ ...formData, experience: text })}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter email"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter phone number"
            value={formData.phone}
            onChangeText={(text) => setFormData({ ...formData, phone: text })}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>License Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter license number"
            value={formData.licenseNumber}
            onChangeText={(text) => setFormData({ ...formData, licenseNumber: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter surgeon bio"
            value={formData.bio}
            onChangeText={(text) => setFormData({ ...formData, bio: text })}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Languages</Text>
          <View style={styles.languageInput}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Add a language"
              value={languageInput}
              onChangeText={setLanguageInput}
              onSubmitEditing={addLanguage}
            />
            <TouchableOpacity style={styles.addButton} onPress={addLanguage}>
              <Ionicons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          {formData.languages.length > 0 && (
            <View style={styles.tags}>
              {formData.languages.map((lang, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{lang}</Text>
                  <TouchableOpacity onPress={() => removeLanguage(lang)}>
                    <Ionicons name="close-circle" size={18} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Working Days</Text>
          <View style={styles.daysContainer}>
            {daysOfWeek.map((day) => (
              <TouchableOpacity
                key={day}
                style={[
                  styles.dayButton,
                  formData.workingDays.includes(day) && styles.dayButtonActive,
                ]}
                onPress={() => toggleWorkingDay(day)}
              >
                <Text
                  style={[
                    styles.dayButtonText,
                    formData.workingDays.includes(day) && styles.dayButtonTextActive,
                  ]}
                >
                  {day.substring(0, 3)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Working Hours</Text>
          <View style={styles.timeContainer}>
            <View style={[styles.input, { flex: 1 }]}>
              <TextInput
                placeholder="09:00"
                value={formData.workingHoursStart}
                onChangeText={(text) => setFormData({ ...formData, workingHoursStart: text })}
                style={{ padding: 0 }}
              />
            </View>
            <Text style={styles.timeSeparator}>-</Text>
            <View style={[styles.input, { flex: 1 }]}>
              <TextInput
                placeholder="17:00"
                value={formData.workingHoursEnd}
                onChangeText={(text) => setFormData({ ...formData, workingHoursEnd: text })}
                style={{ padding: 0 }}
              />
            </View>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <TouchableOpacity
            style={styles.switchContainer}
            onPress={() => setFormData({ ...formData, isActive: !formData.isActive })}
          >
            <Text style={styles.label}>Active Status</Text>
            <View
              style={[
                styles.switch,
                formData.isActive && styles.switchActive,
              ]}
            >
              <View
                style={[
                  styles.switchThumb,
                  formData.isActive && styles.switchThumbActive,
                ]}
              />
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, updateMutation.isPending && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={updateMutation.isPending}
        >
          <Text style={styles.saveButtonText}>
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  form: {
    padding: spacing.base,
  },
  inputGroup: {
    marginBottom: spacing.base,
  },
  label: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  languageInput: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
    padding: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  tagText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dayButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
  dayButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  dayButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  dayButtonTextActive: {
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timeSeparator: {
    fontSize: typography.fontSize.lg,
    color: colors.text.secondary,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.gray[300],
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  switchThumbActive: {
    alignSelf: 'flex-end',
  },
  saveButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.base,
    ...shadows.md,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
});
