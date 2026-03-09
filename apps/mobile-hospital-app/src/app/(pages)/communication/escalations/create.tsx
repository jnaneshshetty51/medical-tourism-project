/**
 * Hospital App - Create Escalation Screen
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  escalationsService,
  EscalationType,
  EscalationSeverity,
} from '../../../../services/api/escalations';
import { colors, spacing, typography, shadows } from '@/theme';

const ESCALATION_TYPES: { value: EscalationType; label: string; icon: string; color: string }[] = [
  { value: 'PATIENT_ESCALATION', label: 'Patient Escalation', icon: 'person-outline', color: colors.status.error },
  { value: 'HOSPITAL_ISSUE', label: 'Hospital Issue', icon: 'business-outline', color: colors.status.warning },
  { value: 'DOCTOR_CLARIFICATION', label: 'Doctor Clarification', icon: 'medical-outline', color: colors.status.info },
  { value: 'INTERNAL_NOTE', label: 'Internal Note', icon: 'document-text-outline', color: colors.status.success },
];

const SEVERITY_OPTIONS: { value: EscalationSeverity; label: string; description: string; color: string }[] = [
  { value: 'LOW', label: 'Low', description: 'Minor issue, can be handled later', color: colors.status.success },
  { value: 'MEDIUM', label: 'Medium', description: 'Standard priority', color: colors.status.warning },
  { value: 'HIGH', label: 'High', description: 'Requires attention soon', color: colors.status.error },
  { value: 'CRITICAL', label: 'Critical', description: 'Immediate action required', color: colors.status.error },
];

export default function CreateEscalationScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [type, setType] = useState<EscalationType | null>(null);
  const [severity, setSeverity] = useState<EscalationSeverity>('MEDIUM');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [relatedCaseId, setRelatedCaseId] = useState('');
  const [tags, setTags] = useState('');
  const [tagList, setTagList] = useState<string[]>([]);

  const createMutation = useMutation({
    mutationFn: () =>
      escalationsService.create({
        type: type!,
        severity,
        title,
        description,
        relatedCaseId: relatedCaseId || undefined,
        tags: tagList,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['escalations'] });
      Alert.alert('Success', 'Escalation created successfully', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to create escalation');
    },
  });

  const handleAddTag = () => {
    if (tags.trim() && !tagList.includes(tags.trim())) {
      setTagList([...tagList, tags.trim()]);
      setTags('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTagList(tagList.filter((tag) => tag !== tagToRemove));
  };

  const handleSubmit = () => {
    if (!type) {
      Alert.alert('Error', 'Please select an escalation type');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }
    createMutation.mutate();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Escalation</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escalation Type *</Text>
          <View style={styles.typeGrid}>
            {ESCALATION_TYPES.map((item) => (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.typeCard,
                  type === item.value && [styles.typeCardActive, { borderColor: item.color }],
                ]}
                onPress={() => setType(item.value)}
              >
                <Ionicons
                  name={item.icon as any}
                  size={32}
                  color={type === item.value ? item.color : colors.text.secondary}
                />
                <Text
                  style={[
                    styles.typeLabel,
                    type === item.value && { color: item.color },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Severity Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Severity *</Text>
          {SEVERITY_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.severityOption,
                severity === option.value && [
                  styles.severityOptionActive,
                  { borderColor: option.color },
                ],
              ]}
              onPress={() => setSeverity(option.value)}
            >
              <View style={[styles.severityDot, { backgroundColor: option.color }]} />
              <View style={styles.severityInfo}>
                <Text style={styles.severityLabel}>{option.label}</Text>
                <Text style={styles.severityDescription}>{option.description}</Text>
              </View>
              {severity === option.value && (
                <Ionicons name="checkmark-circle" size={24} color={option.color} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Title */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter escalation title..."
            value={title}
            onChangeText={setTitle}
            placeholderTextColor={colors.text.tertiary}
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe the issue or escalation..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
            placeholderTextColor={colors.text.tertiary}
          />
        </View>

        {/* Related Case */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Related Case ID (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter case ID if applicable..."
            value={relatedCaseId}
            onChangeText={setRelatedCaseId}
            placeholderTextColor={colors.text.tertiary}
          />
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tags (Optional)</Text>
          <View style={styles.tagInputContainer}>
            <TextInput
              style={styles.tagInput}
              placeholder="Add a tag..."
              value={tags}
              onChangeText={setTags}
              onSubmitEditing={handleAddTag}
              placeholderTextColor={colors.text.tertiary}
            />
            <TouchableOpacity
              style={styles.addTagButton}
              onPress={handleAddTag}
              disabled={!tags.trim()}
            >
              <Ionicons
                name="add"
                size={20}
                color={tags.trim() ? colors.primary.DEFAULT : colors.text.tertiary}
              />
            </TouchableOpacity>
          </View>
          {tagList.length > 0 && (
            <View style={styles.tagsContainer}>
              {tagList.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                  <TouchableOpacity onPress={() => handleRemoveTag(tag)}>
                    <Ionicons name="close-circle" size={16} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!type || !title.trim() || !description.trim() || createMutation.isPending) &&
              styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!type || !title.trim() || !description.trim() || createMutation.isPending}
        >
          {createMutation.isPending ? (
            <ActivityIndicator size="small" color={colors.text.inverse} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color={colors.text.inverse} />
              <Text style={styles.submitButtonText}>Create Escalation</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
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
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.base,
  },
  section: {
    marginBottom: spacing.xl,
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  typeCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.background.secondary,
    gap: spacing.sm,
  },
  typeCardActive: {
    borderWidth: 2,
    backgroundColor: colors.primary.DEFAULT + '10',
  },
  typeLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  severityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.background.secondary,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  severityOptionActive: {
    borderWidth: 2,
    backgroundColor: colors.primary.DEFAULT + '10',
  },
  severityDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  severityInfo: {
    flex: 1,
  },
  severityLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  severityDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    backgroundColor: colors.background.secondary,
    color: colors.text.primary,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  tagInputContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  tagInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    backgroundColor: colors.background.secondary,
    color: colors.text.primary,
  },
  addTagButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.primary.DEFAULT + '10',
    gap: spacing.xs,
  },
  tagText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  actionBar: {
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    ...shadows.sm,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.primary.DEFAULT,
    gap: spacing.sm,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
});
