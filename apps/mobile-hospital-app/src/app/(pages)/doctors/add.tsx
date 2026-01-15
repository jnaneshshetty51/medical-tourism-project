/**
 * Hospital App - Add Doctor Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../theme';
import { doctorsService } from '../../../services/api/doctors';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function AddDoctorScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    specialization: '',
    yearsExperience: '',
    consultationFee: '',
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => doctorsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-doctors'] });
      Alert.alert('Success', 'Doctor added successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.response?.data?.error || 'Failed to add doctor');
    },
  });

  const handleSave = () => {
    if (!formData.name.trim() || !formData.specialization.trim()) {
      Alert.alert('Validation Error', 'Name and specialization are required');
      return;
    }

    createMutation.mutate({
      name: formData.name.trim(),
      specialization: formData.specialization.trim(),
      email: formData.email.trim() || undefined,
      phone: formData.phone.trim() || undefined,
      title: formData.title.trim() || undefined,
      yearsExperience: formData.yearsExperience ? parseInt(formData.yearsExperience) : undefined,
      consultationFee: formData.consultationFee ? parseFloat(formData.consultationFee) : undefined,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Doctor</Text>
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
          style={[styles.saveButton, createMutation.isPending && styles.saveButtonDisabled]} 
          onPress={handleSave}
          disabled={createMutation.isPending}
        >
          <Text style={styles.saveButtonText}>
            {createMutation.isPending ? 'Adding...' : 'Add Doctor'}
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
