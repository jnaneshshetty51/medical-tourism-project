/**
 * Patient App - Create New Case Wizard
 */

import React, { useState } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity, Text, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { casesService } from '@services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@theme';

// Wizard Steps
import WizardStep1 from '@components/cases/WizardStep1';
import WizardStep2 from '@components/cases/WizardStep2';
import WizardStep3 from '@components/cases/WizardStep3';
import WizardStep4 from '@components/cases/WizardStep4';

export default function NewCaseScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);

  // Form Data State
  const [formData, setFormData] = useState({
    treatment: '',
    description: '',
    files: [] as any[],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => casesService.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['patient-cases'] });
      Alert.alert('Success', 'Case created successfully', [
        {
          text: 'View Case',
          onPress: () => {
            router.replace(`/(tabs)/journey/case/${response.case.id}`);
          },
        },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create case');
    },
  });

  const handleNext = () => {
    if (currentStep === 1 && !formData.treatment) {
      Alert.alert('Selection Required', 'Please select a treatment type.');
      return;
    }
    if (currentStep === 2 && !formData.description) {
      Alert.alert('Description Required', 'Please describe your condition.');
      return;
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const handleSubmit = () => {
    createMutation.mutate({
      treatmentType: formData.treatment,
      medicalInfo: formData.description,
      // In a real app, we would upload files first and send URLs.
      // For now, we mock the file attachment logic.
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <WizardStep1
            selectedTreatment={formData.treatment}
            onSelect={(t) => setFormData({ ...formData, treatment: t })}
          />
        );
      case 2:
        return (
          <WizardStep2
            description={formData.description}
            onChange={(d) => setFormData({ ...formData, description: d })}
          />
        );
      case 3:
        return (
          <WizardStep3
            files={formData.files}
            onAddFile={(f) => setFormData({ ...formData, files: [...formData.files, f] })}
            onRemoveFile={(id) => setFormData({ ...formData, files: formData.files.filter(f => f.id !== id) })}
          />
        );
      case 4:
        return <WizardStep4 data={formData} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${(currentStep / 4) * 100}%` }]} />
          </View>
          <Text style={styles.stepIndicator}>{currentStep}/4</Text>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {renderStep()}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, createMutation.isPending && styles.buttonDisabled]}
            onPress={handleNext}
            disabled={createMutation.isPending}
          >
            <Text style={styles.buttonText}>
              {createMutation.isPending ? 'Submitting...' : (currentStep === 4 ? 'Submit Case' : 'Continue')}
            </Text>
            {!createMutation.isPending && (
              <Ionicons name={currentStep === 4 ? "checkmark" : "arrow-forward"} size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 4,
  },
  progressContainer: {
    flex: 1,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 3,
  },
  stepIndicator: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  button: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

