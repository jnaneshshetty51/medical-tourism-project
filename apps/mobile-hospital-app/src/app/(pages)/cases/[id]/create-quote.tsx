/**
 * Hospital App - Create Quote Screen (Enhanced)
 */

import { View, Text, StyleSheet, ScrollView, Alert, Modal, TouchableOpacity, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Input } from '@medical-tourism-project/mobile-shared';
import { quotesService } from '@/services/api/quotes';
import { quoteTemplatesService } from '@/services/api/quote-templates';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '@/theme';
import { PremiumCard } from '@/components/PremiumCard';
import { PremiumButton } from '@/components/PremiumButton';

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
];

interface CostBreakdown {
  procedure: number;
  hospitalStay: number;
  medications: number;
  consultations: number;
  diagnostics: number;
  doctorFee: number;
  icuCost: number;
  other: number;
}

export default function CreateQuoteScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showInclusionsModal, setShowInclusionsModal] = useState(false);
  const [showExclusionsModal, setShowExclusionsModal] = useState(false);
  const [useAutoCalculation, setUseAutoCalculation] = useState(false);

  const [formData, setFormData] = useState({
    templateId: '',
    procedureName: '',
    costMin: '',
    costMax: '',
    currency: 'USD',
    hospitalStayDays: '',
    totalStayDays: '',
    roomType: '',
    notes: '',
    inclusions: [] as string[],
    exclusions: [] as string[],
    costBreakdown: {
      procedure: 0,
      hospitalStay: 0,
      medications: 0,
      consultations: 0,
      diagnostics: 0,
      doctorFee: 0,
      icuCost: 0,
      other: 0,
    } as CostBreakdown,
    variables: '',
    termsAndConditions: '',
  });

  const [newInclusion, setNewInclusion] = useState('');
  const [newExclusion, setNewExclusion] = useState('');

  // Fetch templates
  const { data: templatesData } = useQuery({
    queryKey: ['quote-templates'],
    queryFn: () => quoteTemplatesService.getAll({ isActive: true }),
  });

  // Load template when selected
  useEffect(() => {
    if (formData.templateId && templatesData?.templates) {
      const template = templatesData.templates.find(t => t.id === formData.templateId);
      if (template) {
        setFormData(prev => ({
          ...prev,
          procedureName: template.procedureName || prev.procedureName,
          currency: template.currency || prev.currency,
          hospitalStayDays: template.hospitalStayDays?.toString() || prev.hospitalStayDays,
          totalStayDays: template.totalStayDays?.toString() || prev.totalStayDays,
          roomType: template.roomType || prev.roomType,
          notes: template.notes || prev.notes,
          termsAndConditions: template.termsAndConditions || prev.termsAndConditions,
          inclusions: template.inclusions
            ? (typeof template.inclusions === 'string'
              ? (template.inclusions.startsWith('[') ? JSON.parse(template.inclusions) : [template.inclusions])
              : template.inclusions)
            : prev.inclusions,
          exclusions: template.exclusions
            ? (typeof template.exclusions === 'string'
              ? (template.exclusions.startsWith('[') ? JSON.parse(template.exclusions) : [template.exclusions])
              : template.exclusions)
            : prev.exclusions,
        }));
      }
    }
  }, [formData.templateId, templatesData]);

  // Auto-calculate total from breakdown
  useEffect(() => {
    if (useAutoCalculation) {
      const total = Object.values(formData.costBreakdown).reduce((sum, val) => sum + val, 0);
      const margin = total * 0.1; // 10% margin
      setFormData(prev => ({
        ...prev,
        costMin: (total - margin).toFixed(2),
        costMax: (total + margin).toFixed(2),
      }));
    }
  }, [formData.costBreakdown, useAutoCalculation]);

  const handleAddInclusion = () => {
    if (newInclusion.trim()) {
      setFormData(prev => ({
        ...prev,
        inclusions: [...prev.inclusions, newInclusion.trim()],
      }));
      setNewInclusion('');
      setShowInclusionsModal(false);
    }
  };

  const handleRemoveInclusion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== index),
    }));
  };

  const handleAddExclusion = () => {
    if (newExclusion.trim()) {
      setFormData(prev => ({
        ...prev,
        exclusions: [...prev.exclusions, newExclusion.trim()],
      }));
      setNewExclusion('');
      setShowExclusionsModal(false);
    }
  };

  const handleRemoveExclusion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async () => {
    if (!formData.procedureName || !formData.costMin || !formData.costMax) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const quoteData = {
        ...formData,
        costMin: parseFloat(formData.costMin) || 0,
        costMax: parseFloat(formData.costMax) || 0,
        hospitalStayDays: formData.hospitalStayDays ? parseInt(formData.hospitalStayDays, 10) : null,
        totalStayDays: formData.totalStayDays ? parseInt(formData.totalStayDays, 10) : null,
        inclusions: JSON.stringify(formData.inclusions),
        exclusions: JSON.stringify(formData.exclusions),
        costBreakdown: JSON.stringify(formData.costBreakdown),
      };

      await quotesService.create(caseId!, quoteData);
      Alert.alert('Analysis Complete', 'Your quote has been submitted for platform approval. You will be notified once it is sent to the patient.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create quote');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCurrency = CURRENCIES.find(c => c.code === formData.currency) || CURRENCIES[0];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Quote</Text>
        <Text style={styles.description}>Create a new quote for this case</Text>

        <View style={styles.form}>
          {/* Template Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quote Template (Optional)</Text>
            <TouchableOpacity
              style={styles.templateButton}
              onPress={() => setShowTemplateModal(true)}
            >
              <Ionicons name="document-text" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.templateButtonText}>
                {formData.templateId && templatesData?.templates
                  ? templatesData.templates.find(t => t.id === formData.templateId)?.name || 'Select Template'
                  : 'Select Template'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
            {formData.templateId && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setFormData(prev => ({ ...prev, templateId: '' }))}
              >
                <Text style={styles.clearButtonText}>Clear Template</Text>
              </TouchableOpacity>
            )}
          </View>

          <Input
            label="Procedure Name *"
            placeholder="e.g., Heart Bypass Surgery"
            value={formData.procedureName}
            onChangeText={(text: string) => setFormData({ ...formData, procedureName: text })}
          />

          {/* Currency Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Currency *</Text>
            <TouchableOpacity
              style={styles.currencyButton}
              onPress={() => setShowCurrencyModal(true)}
            >
              <Text style={styles.currencyCode}>{formData.currency}</Text>
              <Text style={styles.currencyName}>{selectedCurrency.name}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          {/* Auto-Calculation Toggle */}
          <View style={styles.toggleSection}>
            <Text style={styles.toggleLabel}>Auto-calculate from cost breakdown</Text>
            <TouchableOpacity
              style={[styles.toggle, useAutoCalculation && styles.toggleActive]}
              onPress={() => setUseAutoCalculation(!useAutoCalculation)}
            >
              <View style={[styles.toggleThumb, useAutoCalculation && styles.toggleThumbActive]} />
            </TouchableOpacity>
          </View>

          {/* Cost Breakdown (for auto-calculation) */}
          {useAutoCalculation && (
            <View style={styles.costBreakdownSection}>
              <Text style={styles.sectionTitle}>Cost Breakdown</Text>
              {Object.entries(formData.costBreakdown).map(([key, value]) => (
                <View key={key} style={styles.costRow}>
                  <Text style={styles.costLabel}>
                    {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                  </Text>
                  <TextInput
                    style={styles.costInput}
                    value={value.toString()}
                    onChangeText={(text) => {
                      const numValue = parseFloat(text) || 0;
                      setFormData(prev => ({
                        ...prev,
                        costBreakdown: {
                          ...prev.costBreakdown,
                          [key]: numValue,
                        },
                      }));
                    }}
                    keyboardType="numeric"
                    placeholder="0"
                  />
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Calculated Total:</Text>
                <Text style={styles.totalValue}>
                  {selectedCurrency.symbol}
                  {Object.values(formData.costBreakdown).reduce((sum, val) => sum + val, 0).toFixed(2)}
                </Text>
              </View>
            </View>
          )}

          {/* Manual Cost Input */}
          <View style={styles.row}>
            <View style={styles.half}>
              <Input
                label="Min Cost *"
                placeholder="0"
                value={formData.costMin}
                onChangeText={(text: string) => setFormData({ ...formData, costMin: text })}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <Input
                label="Max Cost *"
                placeholder="0"
                value={formData.costMax}
                onChangeText={(text: string) => setFormData({ ...formData, costMax: text })}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.half}>
              <Input
                label="Hospital Stay (days)"
                placeholder="0"
                value={formData.hospitalStayDays}
                onChangeText={(text: string) => setFormData({ ...formData, hospitalStayDays: text })}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <Input
                label="Total Stay (days)"
                placeholder="0"
                value={formData.totalStayDays}
                onChangeText={(text: string) => setFormData({ ...formData, totalStayDays: text })}
                keyboardType="numeric"
              />
            </View>
          </View>

          <Input
            label="Room Type"
            placeholder="e.g., Private, Semi-private"
            value={formData.roomType}
            onChangeText={(text: string) => setFormData({ ...formData, roomType: text })}
          />

          {/* Inclusions Editor */}
          <View style={styles.section}>
            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>Inclusions</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowInclusionsModal(true)}
              >
                <Ionicons name="add" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            {formData.inclusions.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listItemText}>{item}</Text>
                <TouchableOpacity onPress={() => handleRemoveInclusion(index)}>
                  <Ionicons name="close-circle" size={24} color={colors.status.error} />
                </TouchableOpacity>
              </View>
            ))}
            {formData.inclusions.length === 0 && (
              <Text style={styles.emptyText}>No inclusions added</Text>
            )}
          </View>

          {/* Exclusions Editor */}
          <View style={styles.section}>
            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>Exclusions</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowExclusionsModal(true)}
              >
                <Ionicons name="add" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            {formData.exclusions.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listItemText}>{item}</Text>
                <TouchableOpacity onPress={() => handleRemoveExclusion(index)}>
                  <Ionicons name="close-circle" size={24} color={colors.status.error} />
                </TouchableOpacity>
              </View>
            ))}
            {formData.exclusions.length === 0 && (
              <Text style={styles.emptyText}>No exclusions added</Text>
            )}
          </View>

          <Input
            label="Cost Variables"
            placeholder="Factors affecting the final bill (e.g., Blood availability, extra stay)..."
            value={formData.variables}
            onChangeText={(text: string) => setFormData({ ...formData, variables: text })}
            multiline
            numberOfLines={3}
          />

          <Input
            label="Terms & Conditions"
            placeholder="Terms and conditions..."
            value={formData.termsAndConditions}
            onChangeText={(text: string) => setFormData({ ...formData, termsAndConditions: text })}
            multiline
            numberOfLines={3}
          />

          <View style={styles.buttonRow}>
            <Button
              title="Preview Quote"
              onPress={() => setShowPreview(true)}
              variant="secondary"
              style={styles.previewButton}
            />
            <Button
              title={isSubmitting ? 'Submitting...' : 'Submit for Review'}
              onPress={handleSubmit}
              disabled={isSubmitting}
              loading={isSubmitting}
              style={styles.submitButton}
            />
          </View>
        </View>
      </View>

      {/* Template Selection Modal */}
      <Modal
        visible={showTemplateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTemplateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Template</Text>
              <TouchableOpacity onPress={() => setShowTemplateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <TouchableOpacity
                style={styles.createTemplateButton}
                onPress={() => {
                  setShowTemplateModal(false);
                  router.push('/(pages)/quotes/templates/new');
                }}
              >
                <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
                <Text style={styles.createTemplateText}>Create New Template</Text>
              </TouchableOpacity>
              
              {templatesData?.templates && templatesData.templates.length > 0 && (
                <>
                  <Text style={styles.templatesSectionTitle}>Available Templates</Text>
                  {templatesData.templates.map((template) => (
                    <TouchableOpacity
                      key={template.id}
                      style={[
                        styles.templateOption,
                        formData.templateId === template.id && styles.templateOptionSelected,
                      ]}
                      onPress={() => {
                        setFormData(prev => ({ ...prev, templateId: template.id }));
                        setShowTemplateModal(false);
                      }}
                    >
                      <View style={styles.templateOptionContent}>
                        <View style={styles.templateHeaderRow}>
                          <Text style={styles.templateOptionName}>{template.name}</Text>
                          {template.isDefault && (
                            <View style={styles.defaultTag}>
                              <Ionicons name="star" size={12} color={colors.primary.DEFAULT} />
                              <Text style={styles.defaultTagText}>Default</Text>
                            </View>
                          )}
                        </View>
                        {template.description && (
                          <Text style={styles.templateOptionDesc}>{template.description}</Text>
                        )}
                        <View style={styles.templateMeta}>
                          <View style={styles.templateCategoryBadge}>
                            <Text style={styles.templateCategoryText}>{template.category}</Text>
                          </View>
                          <Text style={styles.templateProcedure}>{template.procedureName}</Text>
                        </View>
                        {(template as any).usageCount !== undefined && (template as any).usageCount > 0 && (
                          <Text style={styles.templateUsage}>
                            Used {(template as any).usageCount} {(template as any).usageCount === 1 ? 'time' : 'times'}
                          </Text>
                        )}
                      </View>
                      {formData.templateId === template.id && (
                        <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
                      )}
                    </TouchableOpacity>
                  ))}
                </>
              )}
              {(!templatesData?.templates || templatesData.templates.length === 0) && (
                <View style={styles.emptyTemplateState}>
                  <Ionicons name="document-text-outline" size={48} color={colors.text.tertiary} />
                  <Text style={styles.emptyText}>No templates available</Text>
                  <Text style={styles.emptySubtext}>Create your first template to speed up quote generation</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Currency Selection Modal */}
      <Modal
        visible={showCurrencyModal}
        animationType="slide"
        transparent={true}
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
            <ScrollView style={styles.modalBody}>
              {CURRENCIES.map((currency) => (
                <TouchableOpacity
                  key={currency.code}
                  style={[
                    styles.currencyOption,
                    formData.currency === currency.code && styles.currencyOptionSelected,
                  ]}
                  onPress={() => {
                    setFormData(prev => ({ ...prev, currency: currency.code }));
                    setShowCurrencyModal(false);
                  }}
                >
                  <View style={styles.currencyOptionContent}>
                    <Text style={styles.currencyOptionCode}>{currency.code}</Text>
                    <Text style={styles.currencyOptionName}>{currency.name}</Text>
                  </View>
                  {formData.currency === currency.code && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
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
        animationType="slide"
        transparent={true}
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
            <View style={styles.modalBody}>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter inclusion item..."
                value={newInclusion}
                onChangeText={setNewInclusion}
                multiline
              />
              <Button
                title="Add"
                onPress={handleAddInclusion}
                disabled={!newInclusion.trim()}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Exclusions Modal */}
      <Modal
        visible={showExclusionsModal}
        animationType="slide"
        transparent={true}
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
            <View style={styles.modalBody}>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter exclusion item..."
                value={newExclusion}
                onChangeText={setNewExclusion}
                multiline
              />
              <Button
                title="Add"
                onPress={handleAddExclusion}
                disabled={!newExclusion.trim()}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Preview Modal */}
      <Modal
        visible={showPreview}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPreview(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.previewContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Quote Preview</Text>
              <TouchableOpacity onPress={() => setShowPreview(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.previewBody}>
              <PremiumCard>
                <Text style={styles.previewLabel}>Procedure</Text>
                <Text style={styles.previewValue}>{formData.procedureName || 'N/A'}</Text>

                <Text style={styles.previewLabel}>Cost Range</Text>
                <Text style={styles.previewValue}>
                  {selectedCurrency.symbol}{formData.costMin} - {selectedCurrency.symbol}{formData.costMax}
                </Text>

                <Text style={styles.previewLabel}>Currency</Text>
                <Text style={styles.previewValue}>{formData.currency} - {selectedCurrency.name}</Text>

                {formData.hospitalStayDays && (
                  <>
                    <Text style={styles.previewLabel}>Hospital Stay</Text>
                    <Text style={styles.previewValue}>{formData.hospitalStayDays} days</Text>
                  </>
                )}

                {formData.totalStayDays && (
                  <>
                    <Text style={styles.previewLabel}>Total Stay</Text>
                    <Text style={styles.previewValue}>{formData.totalStayDays} days</Text>
                  </>
                )}

                {formData.roomType && (
                  <>
                    <Text style={styles.previewLabel}>Room Type</Text>
                    <Text style={styles.previewValue}>{formData.roomType}</Text>
                  </>
                )}

                {formData.inclusions.length > 0 && (
                  <>
                    <Text style={styles.previewLabel}>Inclusions</Text>
                    {formData.inclusions.map((item, index) => (
                      <Text key={index} style={styles.previewListItem}>• {item}</Text>
                    ))}
                  </>
                )}

                {formData.exclusions.length > 0 && (
                  <>
                    <Text style={styles.previewLabel}>Exclusions</Text>
                    {formData.exclusions.map((item, index) => (
                      <Text key={index} style={styles.previewListItem}>• {item}</Text>
                    ))}
                  </>
                )}

                {formData.notes && (
                  <>
                    <Text style={styles.previewLabel}>Notes</Text>
                    <Text style={styles.previewValue}>{formData.notes}</Text>
                  </>
                )}

                {formData.termsAndConditions && (
                  <>
                    <Text style={styles.previewLabel}>Terms & Conditions</Text>
                    <Text style={styles.previewValue}>{formData.termsAndConditions}</Text>
                  </>
                )}

                {formData.variables && (
                  <>
                    <Text style={styles.previewLabel}>Cost Variables</Text>
                    <Text style={styles.previewValue}>{formData.variables}</Text>
                  </>
                )}
              </PremiumCard>
            </ScrollView>
            <View style={styles.previewActions}>
              <Button
                title="Edit"
                onPress={() => setShowPreview(false)}
                variant="secondary"
                style={styles.previewActionButton}
              />
              <Button
                title="Confirm & Submit"
                onPress={() => {
                  setShowPreview(false);
                  handleSubmit();
                }}
                style={styles.previewActionButton}
              />
            </View>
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
  content: {
    padding: spacing.base,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.xs,
    color: colors.text.primary,
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
  },
  form: {
    backgroundColor: colors.background.primary,
    padding: spacing.lg,
    borderRadius: 16,
    ...shadows.sm,
  },
  section: {
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  templateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.sm,
  },
  templateButtonText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  clearButton: {
    marginTop: spacing.sm,
    alignSelf: 'flex-end',
  },
  clearButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
  },
  currencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.sm,
  },
  currencyCode: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    minWidth: 50,
  },
  currencyName: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  toggleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.base,
  },
  toggleLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.border.light,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.background.primary,
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  costBreakdownSection: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.base,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  costLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  costInput: {
    flex: 1,
    padding: spacing.sm,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.base,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  totalLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  totalValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  addButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: spacing.xs,
  },
  listItemText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
    textAlign: 'center',
    padding: spacing.base,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.base,
  },
  previewButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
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
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.xl,
  },
  templateOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  templateOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    borderWidth: 2,
  },
  templateOptionContent: {
    flex: 1,
  },
  templateOptionName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  templateOptionDesc: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  templateOptionCategory: {
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  createTemplateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    backgroundColor: colors.primary.DEFAULT + '15',
    borderRadius: 12,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT + '30',
  },
  createTemplateText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
  },
  templatesSectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  templateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  defaultTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    backgroundColor: colors.primary.DEFAULT + '20',
    borderRadius: 4,
  },
  defaultTagText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  templateMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  templateCategoryBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
  },
  templateCategoryText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  templateProcedure: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    flex: 1,
  },
  templateUsage: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  emptyTemplateState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptySubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  currencyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  currencyOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    borderWidth: 2,
  },
  currencyOptionContent: {
    flex: 1,
  },
  currencyOptionCode: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  currencyOptionName: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  modalInput: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginBottom: spacing.base,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  previewContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    ...shadows.lg,
  },
  previewBody: {
    padding: spacing.xl,
  },
  previewLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginTop: spacing.base,
    marginBottom: spacing.xs,
  },
  previewValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  previewListItem: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    marginLeft: spacing.sm,
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  previewActionButton: {
    flex: 1,
  },
});
