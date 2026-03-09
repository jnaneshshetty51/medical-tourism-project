/**
 * Hospital App - Edit Doctor Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doctorsService } from '../../../../services/api/doctors';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function EditDoctorScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    specialization: '',
    yearsExperience: '',
    consultationFee: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-doctor', id],
    queryFn: () => doctorsService.getById(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (data?.doctor) {
      setFormData({
        name: data.doctor.name || '',
        email: data.doctor.email || '',
        phone: data.doctor.phone || '',
        title: data.doctor.title || '',
        specialization: data.doctor.specialization || '',
        yearsExperience: data.doctor.yearsExperience?.toString() || '',
        consultationFee: data.doctor.consultationFee?.toString() || '',
      });
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (data: {
      name?: string;
      email?: string;
      phone?: string;
      title?: string;
      specialization?: string;
      yearsExperience?: number;
      consultationFee?: number;
    }) => doctorsService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-doctor', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-doctors'] });
      Alert.alert('Success', 'Doctor updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update doctor');
    },
  });

  const handleSave = () => {
    if (!formData.name.trim() || !formData.specialization.trim()) {
      Alert.alert('Error', 'Name and specialization are required');
      return;
    }

    const updateData: any = {
      name: formData.name.trim(),
      specialization: formData.specialization.trim(),
    };

    if (formData.email.trim()) {
      updateData.email = formData.email.trim();
    }
    if (formData.phone.trim()) {
      updateData.phone = formData.phone.trim();
    }
    if (formData.title.trim()) {
      updateData.title = formData.title.trim();
    }
    if (formData.yearsExperience.trim()) {
      const years = parseInt(formData.yearsExperience, 10);
      if (!isNaN(years)) {
        updateData.yearsExperience = years;
      }
    }
    if (formData.consultationFee.trim()) {
      const fee = parseFloat(formData.consultationFee);
      if (!isNaN(fee)) {
        updateData.consultationFee = fee;
      }
    }

    updateMutation.mutate(updateData);
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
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
        <Text style={styles.title}>Edit Doctor</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter doctor name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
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
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Dr., Prof."
            value={formData.title}
            onChangeText={(text) => setFormData({ ...formData, title: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Specialization *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter specialization"
            value={formData.specialization}
            onChangeText={(text) => setFormData({ ...formData, specialization: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Years of Experience</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter years"
            value={formData.yearsExperience}
            onChangeText={(text) => setFormData({ ...formData, yearsExperience: text })}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Consultation Fee</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter fee amount"
            value={formData.consultationFee}
            onChangeText={(text) => setFormData({ ...formData, consultationFee: text })}
            keyboardType="numeric"
          />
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
