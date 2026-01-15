/**
 * Hospital App - Edit Survey Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surveysService } from '../../../../services/api/surveys';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function EditSurveyScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [expiresAt, setExpiresAt] = useState('');
  const [sendNow, setSendNow] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-survey', id],
    queryFn: () => surveysService.getById(id!),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => surveysService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-survey', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-surveys'] });
      Alert.alert('Success', 'Survey updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.response?.data?.error || 'Failed to update survey');
    },
  });

  useEffect(() => {
    if (data?.survey?.expiresAt) {
      const date = new Date(data.survey.expiresAt);
      setExpiresAt(date.toISOString().split('T')[0]);
    }
  }, [data]);

  const handleSave = () => {
    const updateData: any = {};
    
    if (expiresAt) {
      updateData.expiresAt = new Date(expiresAt).toISOString();
    }
    
    if (sendNow) {
      updateData.sendNow = true;
    }

    updateMutation.mutate(updateData);
  };

  if (isLoading && !data) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.loading}>Loading...</Text>
        </View>
      </View>
    );
  }

  const survey = data?.survey;
  if (!survey) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.error}>Survey not found</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Survey</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.form}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Survey Information</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Survey Type</Text>
            <Text style={styles.infoValue}>{survey.surveyType}</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Template</Text>
            <Text style={styles.infoValue}>{survey.template.name}</Text>
          </View>
          {survey.case && (
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Case</Text>
              <Text style={styles.infoValue}>{survey.case.treatmentType}</Text>
            </View>
          )}
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={styles.infoValue}>{survey.status}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Expiration Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={expiresAt}
              onChangeText={setExpiresAt}
              placeholderTextColor={colors.text.tertiary}
            />
            <Text style={styles.helpText}>
              Leave empty for no expiration
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <TouchableOpacity
              style={styles.switchContainer}
              onPress={() => setSendNow(!sendNow)}
            >
              <View style={styles.switchLabelContainer}>
                <Text style={styles.label}>Send Survey Now</Text>
                <Text style={styles.helpText}>
                  Send the survey immediately after saving
                </Text>
              </View>
              <View
                style={[
                  styles.switch,
                  sendNow && styles.switchActive,
                ]}
              >
                <View
                  style={[
                    styles.switchThumb,
                    sendNow && styles.switchThumbActive,
                  ]}
                />
              </View>
            </TouchableOpacity>
          </View>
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
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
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
  section: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  infoCard: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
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
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  helpText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  switchLabelContainer: {
    flex: 1,
    marginRight: spacing.base,
  },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.gray[300],
    paddingHorizontal: 2,
    justifyContent: 'center',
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
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
