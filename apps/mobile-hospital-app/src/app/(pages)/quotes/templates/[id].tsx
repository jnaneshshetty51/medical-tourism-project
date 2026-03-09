/**
 * Hospital App - Edit Quote Template Screen
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quoteTemplatesService } from '@/services/api/quote-templates';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { colors, spacing, typography } from '@/theme';
import { PremiumCard } from '@/components/PremiumCard';
import { PremiumButton } from '@/components/PremiumButton';
import { Input } from '@medical-tourism-project/mobile-shared';

const CATEGORIES = [
  'CARDIOLOGY',
  'ORTHOPEDIC',
  'ONCOLOGY',
  'NEUROLOGY',
  'COSMETIC',
  'DENTAL',
  'FERTILITY',
  'GENERAL',
  'Consultation',
  'Surgery',
];

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
];

export default function EditTemplateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showInclusionsModal, setShowInclusionsModal] = useState(false);
  const [showExclusionsModal, setShowExclusionsModal] = useState(false);

  const { data: templateData, isLoading } = useQuery({
    queryKey: ['quote-template', id],
    queryFn: () => quoteTemplatesService.getById(id!),
    enabled: !!id,
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    procedureName: '',
    currency: 'USD',
    hospitalStayDays: '',
    totalStayDays: '',
    roomType: '',
    notes: '',
    termsAndConditions: '',
    inclusions: [] as string[],
    exclusions: [] as string[],
    isDefault: false,
    isActive: true,
  });

  const [newInclusion, setNewInclusion] = useState('');
  const [newExclusion, setNewExclusion] = useState('');

  // Load template data when fetched
  useEffect(() => {
    if (templateData) {
      try {
        const inclusions = templateData.inclusions
          ? typeof templateData.inclusions === 'string'
            ? JSON.parse(templateData.inclusions)
            : templateData.inclusions
          : [];
        const exclusions = templateData.exclusions
          ? typeof templateData.exclusions === 'string'
            ? JSON.parse(templateData.exclusions)
            : templateData.exclusions
          : [];

        setFormData({
          name: templateData.name || '',
          description: templateData.description || '',
          category: templateData.category || '',
          procedureName: templateData.procedureName || '',
          currency: templateData.currency || 'USD',
          hospitalStayDays: templateData.hospitalStayDays?.toString() || '',
          totalStayDays: templateData.totalStayDays?.toString() || '',
          roomType: templateData.roomType || '',
          notes: templateData.notes || '',
          termsAndConditions: templateData.termsAndConditions || '',
          inclusions: Array.isArray(inclusions) ? inclusions : [],
          exclusions: Array.isArray(exclusions) ? exclusions : [],
          isDefault: templateData.isDefault || false,
          isActive: templateData.isActive !== undefined ? templateData.isActive : true,
        });
      } catch (error) {
        console.error('Error parsing template data:', error);
      }
    }
  }, [templateData]);

  const updateMutation = useMutation({
    mutationFn: () => {
      const payload: any = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        category: formData.category,
        procedureName: formData.procedureName.trim(),
        currency: formData.currency,
        hospitalStayDays: formData.hospitalStayDays ? parseInt(formData.hospitalStayDays) : undefined,
        totalStayDays: formData.totalStayDays ? parseInt(formData.totalStayDays) : undefined,
        roomType: formData.roomType.trim() || undefined,
        notes: formData.notes.trim() || undefined,
        termsAndConditions: formData.termsAndConditions.trim() || undefined,
        inclusions: formData.inclusions.length > 0 ? JSON.stringify(formData.inclusions) : undefined,
        exclusions: formData.exclusions.length > 0 ? JSON.stringify(formData.exclusions) : undefined,
        isDefault: formData.isDefault,
        isActive: formData.isActive,
      };
      return quoteTemplatesService.update(id!, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quote-templates'] });
      queryClient.invalidateQueries({ queryKey: ['quote-template', id] });
      Alert.alert('Success', 'Template updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update template');
    },
  });

  const handleSave = () => {
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Template name is required');
      return;
    }
    if (!formData.category) {
      Alert.alert('Validation Error', 'Category is required');
      return;
    }
    if (!formData.procedureName.trim()) {
      Alert.alert('Validation Error', 'Procedure name is required');
      return;
    }

    updateMutation.mutate();
  };

  const addInclusion = () => {
    if (newInclusion.trim()) {
      setFormData((prev) => ({
        ...prev,
        inclusions: [...prev.inclusions, newInclusion.trim()],
      }));
      setNewInclusion('');
    }
  };

  const removeInclusion = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== index),
    }));
  };

  const addExclusion = () => {
    if (newExclusion.trim()) {
      setFormData((prev) => ({
        ...prev,
        exclusions: [...prev.exclusions, newExclusion.trim()],
      }));
      setNewExclusion('');
    }
  };

  const removeExclusion = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index),
    }));
  };

  const selectedCurrency = CURRENCIES.find((c) => c.code === formData.currency) || CURRENCIES[0];

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading template...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Template</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <PremiumCard style={styles.card}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <Input
            label="Template Name *"
            placeholder="e.g., Standard Heart Surgery"
            value={formData.name}
            onChangeText={(text: string) => setFormData({ ...formData, name: text })}
          />

          <Input
            label="Description"
            placeholder="Brief description of this template"
            value={formData.description}
            onChangeText={(text: string) => setFormData({ ...formData, description: text })}
            multiline
            numberOfLines={3}
            style={styles.textArea}
          />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category *</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowCategoryModal(true)}
            >
              <Text style={[styles.pickerText, !formData.category && styles.pickerPlaceholder]}>
                {formData.category || 'Select Category'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <Input
            label="Procedure Name *"
            placeholder="e.g., Heart Bypass Surgery"
            value={formData.procedureName}
            onChangeText={(text: string) => setFormData({ ...formData, procedureName: text })}
          />
        </PremiumCard>

        <PremiumCard style={styles.card}>
          <Text style={styles.sectionTitle}>Pricing & Details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Currency</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowCurrencyModal(true)}
            >
              <Text style={styles.pickerText}>
                {selectedCurrency.symbol} {selectedCurrency.code} - {selectedCurrency.name}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Hospital Stay (Days)"
                placeholder="0"
                value={formData.hospitalStayDays}
                onChangeText={(text: string) => setFormData({ ...formData, hospitalStayDays: text })}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Total Stay (Days)"
                placeholder="0"
                value={formData.totalStayDays}
                onChangeText={(text: string) => setFormData({ ...formData, totalStayDays: text })}
                keyboardType="numeric"
              />
            </View>
          </View>

          <Input
            label="Room Type"
            placeholder="e.g., Private Room, ICU"
            value={formData.roomType}
            onChangeText={(text: string) => setFormData({ ...formData, roomType: text })}
          />
        </PremiumCard>

        <PremiumCard style={styles.card}>
          <Text style={styles.sectionTitle}>Inclusions</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowInclusionsModal(true)}
          >
            <Ionicons name="add-circle" size={20} color={colors.primary.DEFAULT} />
            <Text style={styles.addButtonText}>Add Inclusion</Text>
          </TouchableOpacity>

          {formData.inclusions.length > 0 && (
            <View style={styles.listContainer}>
              {formData.inclusions.map((item, index) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.listItemText}>{item}</Text>
                  <TouchableOpacity onPress={() => removeInclusion(index)}>
                    <Ionicons name="close-circle" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </PremiumCard>

        <PremiumCard style={styles.card}>
          <Text style={styles.sectionTitle}>Exclusions</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowExclusionsModal(true)}
          >
            <Ionicons name="add-circle" size={20} color={colors.primary.DEFAULT} />
            <Text style={styles.addButtonText}>Add Exclusion</Text>
          </TouchableOpacity>

          {formData.exclusions.length > 0 && (
            <View style={styles.listContainer}>
              {formData.exclusions.map((item, index) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.listItemText}>{item}</Text>
                  <TouchableOpacity onPress={() => removeExclusion(index)}>
                    <Ionicons name="close-circle" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </PremiumCard>

        <PremiumCard style={styles.card}>
          <Text style={styles.sectionTitle}>Additional Information</Text>

          <Input
            label="Notes"
            placeholder="Additional notes or instructions"
            value={formData.notes}
            onChangeText={(text: string) => setFormData({ ...formData, notes: text })}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          <Input
            label="Terms & Conditions"
            placeholder="Terms and conditions for this template"
            value={formData.termsAndConditions}
            onChangeText={(text: string) => setFormData({ ...formData, termsAndConditions: text })}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />
        </PremiumCard>

        <PremiumCard style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchLabelContainer}>
              <Text style={styles.switchLabel}>Set as Default</Text>
              <Text style={styles.switchDescription}>
                This template will be used as default for this category
              </Text>
            </View>
            <Switch
              value={formData.isDefault}
              onValueChange={(value) => setFormData({ ...formData, isDefault: value })}
              trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
            />
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchLabelContainer}>
              <Text style={styles.switchLabel}>Active</Text>
              <Text style={styles.switchDescription}>
                Inactive templates won't appear in the selection list
              </Text>
            </View>
            <Switch
              value={formData.isActive}
              onValueChange={(value) => setFormData({ ...formData, isActive: value })}
              trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
            />
          </View>
        </PremiumCard>
      </ScrollView>

      <View style={styles.footer}>
        <PremiumButton
          title="Update Template"
          onPress={handleSave}
          variant="primary"
          fullWidth
          loading={updateMutation.isPending}
        />
      </View>

      {/* Category Modal */}
      <Modal
        visible={showCategoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={styles.modalItem}
                  onPress={() => {
                    setFormData({ ...formData, category });
                    setShowCategoryModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{category}</Text>
                  {formData.category === category && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Currency Modal */}
      <Modal
        visible={showCurrencyModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCurrencyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Currency</Text>
              <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {CURRENCIES.map((currency) => (
                <TouchableOpacity
                  key={currency.code}
                  style={styles.modalItem}
                  onPress={() => {
                    setFormData({ ...formData, currency: currency.code });
                    setShowCurrencyModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>
                    {currency.symbol} {currency.code} - {currency.name}
                  </Text>
                  {formData.currency === currency.code && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Inclusions Modal */}
      <Modal
        visible={showInclusionsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInclusionsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Inclusion</Text>
              <TouchableOpacity onPress={() => setShowInclusionsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalInputContainer}>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter inclusion item"
                value={newInclusion}
                onChangeText={setNewInclusion}
                onSubmitEditing={addInclusion}
              />
              <TouchableOpacity style={styles.modalAddButton} onPress={addInclusion}>
                <Text style={styles.modalAddButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {formData.inclusions.map((item, index) => (
                <View key={index} style={styles.modalListItem}>
                  <Text style={styles.modalListItemText}>{item}</Text>
                  <TouchableOpacity onPress={() => removeInclusion(index)}>
                    <Ionicons name="trash-outline" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Exclusions Modal */}
      <Modal
        visible={showExclusionsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowExclusionsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Exclusion</Text>
              <TouchableOpacity onPress={() => setShowExclusionsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalInputContainer}>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter exclusion item"
                value={newExclusion}
                onChangeText={setNewExclusion}
                onSubmitEditing={addExclusion}
              />
              <TouchableOpacity style={styles.modalAddButton} onPress={addExclusion}>
                <Text style={styles.modalAddButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {formData.exclusions.map((item, index) => (
                <View key={index} style={styles.modalListItem}>
                  <Text style={styles.modalListItemText}>{item}</Text>
                  <TouchableOpacity onPress={() => removeExclusion(index)}>
                    <Ionicons name="trash-outline" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              ))}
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
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing.xl * 2,
  },
  card: {
    marginBottom: spacing.base,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  pickerText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
  },
  pickerPlaceholder: {
    color: colors.text.tertiary,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.primary.DEFAULT + '10',
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  addButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  listContainer: {
    gap: spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  listItemText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  switchLabelContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  switchLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  switchDescription: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalItemText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
  },
  modalInputContainer: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalInput: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
  },
  modalAddButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
    justifyContent: 'center',
  },
  modalAddButtonText: {
    color: '#fff',
    fontWeight: typography.fontWeight.bold,
  },
  modalListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalListItemText: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
  },
});
