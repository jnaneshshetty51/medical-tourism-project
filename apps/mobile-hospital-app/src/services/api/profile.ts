/**
 * Hospital App - Profile API Service
 */

import apiClient from './client';

export interface HospitalProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  website: string | null;
  description: string | null;
  logo: string | null;
  specialties: string[];
  accreditations: string[];
  // New fields for Profile & Capability Management
  departments: string[];
  infrastructure: {
    totalBeds: number;
    icuBeds: number;
    operatingTheaters: number;
    specializedEquipment: string[];
  };
  documents: {
    accreditations: Array<{ name: string; url: string; expiry: string }>;
    licenses: Array<{ name: string; url: string; expiry: string }>;
  };
  doctors: { id: string; name: string; specialization: string; image?: string }[];
  facilities: string[];
  emergencyServices: boolean;
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
}

export const profileService = {
  /**
   * Get hospital profile
   */
  get: async (): Promise<{ profile: HospitalProfile }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<{ profile: HospitalProfile }>('/api/hospital/profile');
    // return response.data;

    // Returning mock data for development
    return {
      profile: {
        id: 'h1',
        name: 'Hospenz International Hospital',
        email: 'admin@hospenz-hospital.com',
        phone: '+91 98765 43210',
        address: '123 Healthcare Ave, Medical District',
        city: 'Bangalore',
        country: 'India',
        website: 'https://hospenz-hospital.com',
        description: 'A leading multi-specialty hospital providing world-class healthcare services with state-of-the-art infrastructure and a team of globally recognized experts.',
        logo: null,
        specialties: ['Cardiology', 'Oncology', 'Orthopedics', 'Neurology', 'IVF'],
        accreditations: ['JCI Accredited', 'NABH Elite'],
        departments: [
          'Emergency & Trauma',
          'Cardiology Unit',
          'Surgical ICU',
          'Diagnostic Imaging',
          'Physical Therapy',
        ],
        infrastructure: {
          totalBeds: 500,
          icuBeds: 120,
          operatingTheaters: 15,
          specializedEquipment: [
            '3T Tesla MRI',
            'CyberKnife',
            'Da Vinci Robotic System',
            'LINAC Accelerator',
          ],
        },
        documents: {
          accreditations: [
            { name: 'JCI Global Award', url: 'https://example.com/jci.pdf', expiry: '2025-12-31' },
            { name: 'NABH Certification', url: 'https://example.com/nabh.pdf', expiry: '2024-06-15' },
          ],
          licenses: [
            { name: 'MOH Hospital License', url: 'https://example.com/lic1.pdf', expiry: '2025-12-31' },
          ],
        },
        doctors: [
          { id: 'd1', name: 'Dr. James Wilson', specialization: 'Cardiac Surgery' },
          { id: 'd2', name: 'Dr. Sarah Smith', specialization: 'Neurology' },
        ],
        facilities: ['24/7 Pharmacy', 'Diagnostic Lab', 'Blood Bank', 'Ambulance Service', 'Cafeteria', 'ATM'],
        emergencyServices: true,
        approvalStatus: 'APPROVED',
      },
    };
  },

  /**
   * Update hospital profile
   */
  update: async (data: Partial<HospitalProfile>): Promise<{ profile: HospitalProfile }> => {
    // For now, simulating a successful update with the submitted status
    return {
      profile: {
        ...(await profileService.get()).profile,
        ...data,
        approvalStatus: 'PENDING', // Submitting always sets to pending in this mock flow
      } as HospitalProfile,
    };
  },

  /**
   * Upload hospital logo
   */
  uploadLogo: async (imageUri: string): Promise<{ logo: string }> => {
    const formData = new FormData();
    const filename = imageUri.split('/').pop() || `logo_${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('file', {
      uri: imageUri,
      name: filename,
      type,
    } as any);

    const response = await apiClient.post<{ logo: string }>('/api/hospital/profile/logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
