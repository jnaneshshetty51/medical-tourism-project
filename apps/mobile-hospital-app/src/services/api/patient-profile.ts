/**
 * Hospital App - Patient Profile API Service
 */

import apiClient from './client';

export interface PatientProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'M' | 'F' | 'O';
  country?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };
  passportDetails?: {
    number: string;
    expiryDate: string;
    issuingCountry: string;
  };
  preferredLanguage?: string;
  timeZone?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MedicalProfile {
  id: string;
  patientId: string;
  existingConditions?: Array<{
    id: string;
    condition: string;
    diagnosisDate?: string;
    status: 'ACTIVE' | 'RESOLVED' | 'CHRONIC';
    notes?: string;
  }>;
  pastSurgeries?: Array<{
    id: string;
    surgery: string;
    date: string;
    hospital?: string;
    surgeon?: string;
    notes?: string;
  }>;
  allergies?: Array<{
    id: string;
    allergen: string;
    severity: 'MILD' | 'MODERATE' | 'SEVERE';
    reaction?: string;
    notes?: string;
  }>;
  currentMedications?: Array<{
    id: string;
    medication: string;
    dosage: string;
    frequency: string;
    startDate?: string;
    prescriber?: string;
    notes?: string;
  }>;
  reports?: Array<{
    id: string;
    name: string;
    url: string;
    category: string;
    uploadDate: string;
    uploadedBy?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface UpdatePatientProfileData {
  name?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'M' | 'F' | 'O';
  country?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };
  passportDetails?: {
    number: string;
    expiryDate: string;
    issuingCountry: string;
  };
  preferredLanguage?: string;
  timeZone?: string;
}

export interface AddConditionData {
  condition: string;
  diagnosisDate?: string;
  status: 'ACTIVE' | 'RESOLVED' | 'CHRONIC';
  notes?: string;
}

export interface AddSurgeryData {
  surgery: string;
  date: string;
  hospital?: string;
  surgeon?: string;
  notes?: string;
}

export interface AddAllergyData {
  allergen: string;
  severity: 'MILD' | 'MODERATE' | 'SEVERE';
  reaction?: string;
  notes?: string;
}

export interface AddMedicationData {
  medication: string;
  dosage: string;
  frequency: string;
  startDate?: string;
  prescriber?: string;
  notes?: string;
}

export const patientProfileService = {
  /**
   * Get patient profile by patient ID
   */
  getByPatientId: async (patientId: string): Promise<{ profile: PatientProfile }> => {
    const response = await apiClient.get<{ profile: PatientProfile }>(`/api/hospital/patients/${patientId}/profile`);
    return response.data;
  },

  /**
   * Get patient profile by case ID
   */
  getByCaseId: async (caseId: string): Promise<{ profile: PatientProfile }> => {
    const response = await apiClient.get<{ profile: PatientProfile }>(`/api/hospital/cases/${caseId}/patient/profile`);
    return response.data;
  },

  /**
   * Update patient profile
   */
  update: async (patientId: string, data: UpdatePatientProfileData): Promise<{ profile: PatientProfile }> => {
    const response = await apiClient.patch<{ profile: PatientProfile }>(`/api/hospital/patients/${patientId}/profile`, data);
    return response.data;
  },

  /**
   * Get medical profile by patient ID
   */
  getMedicalProfile: async (patientId: string): Promise<{ medicalProfile: MedicalProfile }> => {
    const response = await apiClient.get<{ medicalProfile: MedicalProfile }>(`/api/hospital/patients/${patientId}/medical-profile`);
    return response.data;
  },

  /**
   * Get medical profile by case ID
   */
  getMedicalProfileByCaseId: async (caseId: string): Promise<{ medicalProfile: MedicalProfile }> => {
    const response = await apiClient.get<{ medicalProfile: MedicalProfile }>(`/api/hospital/cases/${caseId}/patient/medical-profile`);
    return response.data;
  },

  /**
   * Add existing condition
   */
  addCondition: async (patientId: string, data: AddConditionData): Promise<{ condition: NonNullable<MedicalProfile['existingConditions']>[0] }> => {
    const response = await apiClient.post<{ condition: NonNullable<MedicalProfile['existingConditions']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/conditions`,
      data
    );
    return response.data;
  },

  /**
   * Update existing condition
   */
  updateCondition: async (patientId: string, conditionId: string, data: Partial<AddConditionData>): Promise<{ condition: NonNullable<MedicalProfile['existingConditions']>[0] }> => {
    const response = await apiClient.patch<{ condition: NonNullable<MedicalProfile['existingConditions']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/conditions/${conditionId}`,
      data
    );
    return response.data;
  },

  /**
   * Delete existing condition
   */
  deleteCondition: async (patientId: string, conditionId: string): Promise<void> => {
    await apiClient.delete(`/api/hospital/patients/${patientId}/medical-profile/conditions/${conditionId}`);
  },

  /**
   * Add past surgery
   */
  addSurgery: async (patientId: string, data: AddSurgeryData): Promise<{ surgery: NonNullable<MedicalProfile['pastSurgeries']>[0] }> => {
    const response = await apiClient.post<{ surgery: NonNullable<MedicalProfile['pastSurgeries']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/surgeries`,
      data
    );
    return response.data;
  },

  /**
   * Update past surgery
   */
  updateSurgery: async (patientId: string, surgeryId: string, data: Partial<AddSurgeryData>): Promise<{ surgery: NonNullable<MedicalProfile['pastSurgeries']>[0] }> => {
    const response = await apiClient.patch<{ surgery: NonNullable<MedicalProfile['pastSurgeries']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/surgeries/${surgeryId}`,
      data
    );
    return response.data;
  },

  /**
   * Delete past surgery
   */
  deleteSurgery: async (patientId: string, surgeryId: string): Promise<void> => {
    await apiClient.delete(`/api/hospital/patients/${patientId}/medical-profile/surgeries/${surgeryId}`);
  },

  /**
   * Add allergy
   */
  addAllergy: async (patientId: string, data: AddAllergyData): Promise<{ allergy: NonNullable<MedicalProfile['allergies']>[0] }> => {
    const response = await apiClient.post<{ allergy: NonNullable<MedicalProfile['allergies']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/allergies`,
      data
    );
    return response.data;
  },

  /**
   * Update allergy
   */
  updateAllergy: async (patientId: string, allergyId: string, data: Partial<AddAllergyData>): Promise<{ allergy: NonNullable<MedicalProfile['allergies']>[0] }> => {
    const response = await apiClient.patch<{ allergy: NonNullable<MedicalProfile['allergies']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/allergies/${allergyId}`,
      data
    );
    return response.data;
  },

  /**
   * Delete allergy
   */
  deleteAllergy: async (patientId: string, allergyId: string): Promise<void> => {
    await apiClient.delete(`/api/hospital/patients/${patientId}/medical-profile/allergies/${allergyId}`);
  },

  /**
   * Add current medication
   */
  addMedication: async (patientId: string, data: AddMedicationData): Promise<{ medication: NonNullable<MedicalProfile['currentMedications']>[0] }> => {
    const response = await apiClient.post<{ medication: NonNullable<MedicalProfile['currentMedications']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/medications`,
      data
    );
    return response.data;
  },

  /**
   * Update current medication
   */
  updateMedication: async (patientId: string, medicationId: string, data: Partial<AddMedicationData>): Promise<{ medication: NonNullable<MedicalProfile['currentMedications']>[0] }> => {
    const response = await apiClient.patch<{ medication: NonNullable<MedicalProfile['currentMedications']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/medications/${medicationId}`,
      data
    );
    return response.data;
  },

  /**
   * Delete current medication
   */
  deleteMedication: async (patientId: string, medicationId: string): Promise<void> => {
    await apiClient.delete(`/api/hospital/patients/${patientId}/medical-profile/medications/${medicationId}`);
  },

  /**
   * Upload medical report
   */
  uploadReport: async (patientId: string, data: {
    name: string;
    url: string;
    category: string;
    notes?: string;
  }): Promise<{ report: NonNullable<MedicalProfile['reports']>[0] }> => {
    const response = await apiClient.post<{ report: NonNullable<MedicalProfile['reports']>[0] }>(
      `/api/hospital/patients/${patientId}/medical-profile/reports`,
      data
    );
    return response.data;
  },

  /**
   * Delete medical report
   */
  deleteReport: async (patientId: string, reportId: string): Promise<void> => {
    await apiClient.delete(`/api/hospital/patients/${patientId}/medical-profile/reports/${reportId}`);
  },
};
