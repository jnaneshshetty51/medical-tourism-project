/**
 * Hospital App - Doctors API Service
 */

import apiClient from './client';

export interface Doctor {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  specialization: string;
  subSpecialty: string | null;
  yearsExperience: number | null;
  isAvailable: boolean;
  isVerified: boolean;
  consultationFee: number | null;
  certifications: string[];
  languages: string[];
  treatmentTypes: string[];
}

export interface DoctorsResponse {
  doctors: Doctor[];
}

export const doctorsService = {
  /**
   * Get all doctors
   */
  getAll: async (params?: {
    specialization?: string;
    isAvailable?: boolean;
  }): Promise<DoctorsResponse> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<DoctorsResponse>('/api/hospital/doctors', { params });
    // return response.data;

    // Returning mock data for development
    return {
      doctors: [
        {
          id: 'd1',
          name: 'Dr. James Wilson',
          email: 'j.wilson@hospital.com',
          phone: '+1 234 567 8901',
          title: 'Senior Cardiac Surgeon',
          specialization: 'Cardiology',
          subSpecialty: 'Cardiovascular Surgery',
          yearsExperience: 15,
          isAvailable: true,
          isVerified: true,
          consultationFee: 250,
          certifications: ['ABCS Certified', 'Fellow of the American College of Surgeons'],
          languages: ['English', 'Spanish'],
          treatmentTypes: ['Heart Bypass Surgery', 'Valve Replacement', 'Angioplasty'],
        },
        {
          id: 'd2',
          name: 'Dr. Sarah Smith',
          email: 's.smith@hospital.com',
          phone: '+1 234 567 8902',
          title: 'Lead Neurologist',
          specialization: 'Neurology',
          subSpecialty: 'Neuro-oncology',
          yearsExperience: 12,
          isAvailable: true,
          isVerified: true,
          consultationFee: 200,
          certifications: ['Board Certified Neurologist'],
          languages: ['English', 'French'],
          treatmentTypes: ['Brain Tumor Surgery', 'Spinal Surgery', 'Deep Brain Stimulation'],
        },
        {
          id: 'd3',
          name: 'Dr. Elena Rodriguez',
          email: 'e.rodriguez@hospital.com',
          phone: '+1 234 567 8903',
          title: 'Consultant Orthopedic Surgeon',
          specialization: 'Orthopedics',
          subSpecialty: 'Sports Medicine',
          yearsExperience: 10,
          isAvailable: true,
          isVerified: true,
          consultationFee: 180,
          certifications: ['FAAOS Certified'],
          languages: ['English', 'Portuguese'],
          treatmentTypes: ['Knee Replacement', 'Hip Replacement', 'ACL Reconstruction'],
        },
      ],
    };
  },

  /**
   * Get doctor by ID
   */
  getById: async (id: string): Promise<{ doctor: Doctor }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<{ doctor: Doctor }>(`/api/hospital/doctors/${id}`);
    // return response.data;

    // Returning mock data for development
    return {
      doctor: {
        id,
        name: 'Dr. James Wilson',
        email: 'j.wilson@hospital.com',
        phone: '+1 234 567 8901',
        title: 'Senior Cardiac Surgeon',
        specialization: 'Cardiology',
        subSpecialty: 'Cardiovascular Surgery',
        yearsExperience: 15,
        isAvailable: true,
        isVerified: true,
        consultationFee: 250,
        certifications: ['ABCS Certified', 'Fellow of the American College of Surgeons'],
        languages: ['English', 'Spanish'],
        treatmentTypes: ['Heart Bypass Surgery', 'Valve Replacement', 'Angioplasty'],
      },
    };
  },

  /**
   * Get doctor performance metrics
   */
  getMetrics: async (id: string): Promise<{
    totalCases: number;
    activeCases: number;
    completedCases: number;
    avgResponseTime: number | null;
    satisfactionRating: number | null;
    recentAssignments: Array<{
      id: string;
      assignedAt: string;
      case: {
        id: string;
        treatmentType: string;
        caseReference: string;
      };
    }>;
  }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get(`/api/hospital/doctors/${id}/metrics`);
    // return response.data;

    // Returning mock data for development
    return {
      totalCases: 245,
      activeCases: 42,
      completedCases: 198,
      avgResponseTime: 3.5,
      satisfactionRating: 4.8,
      recentAssignments: [
        {
          id: 'a1',
          assignedAt: '2023-11-20T10:00:00Z',
          case: {
            id: 'c1',
            treatmentType: 'Heart Bypass Surgery',
            caseReference: 'CASE-4928',
          },
        },
        {
          id: 'a2',
          assignedAt: '2023-11-19T14:30:00Z',
          case: {
            id: 'c2',
            treatmentType: 'Valve Replacement',
            caseReference: 'CASE-3321',
          },
        },
      ],
    };
  },

  /**
   * Create new doctor
   */
  create: async (data: {
    name: string;
    specialization: string;
    email?: string;
    phone?: string;
    title?: string;
    subSpecialty?: string;
    yearsExperience?: number;
    consultationFee?: number;
    certifications?: string[];
    languages?: string[];
    treatmentTypes?: string[];
    isAvailable?: boolean;
  }): Promise<{ doctor: Doctor }> => {
    const response = await apiClient.post<{ doctor: Doctor }>('/api/hospital/doctors', data);
    return response.data;
  },

  /**
   * Update doctor
   */
  update: async (id: string, data: Partial<Doctor>) => {
    const response = await apiClient.put(`/api/hospital/doctors/${id}`, data);
    return response.data;
  },

  /**
   * Get assignments for a doctor
   */
  getAssignments: async (id: string): Promise<{
    assignments: Array<{
      id: string;
      caseId: string;
      role: 'PRIMARY' | 'ASSISTANT' | 'CONSULTANT';
      assignedAt: string;
      case: {
        id: string;
        caseReference: string;
        treatmentType: string;
        status: string;
        patient: {
          name: string;
          country: string | null;
        };
      };
    }>;
  }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get(`/api/hospital/doctors/${id}/assignments`);
    // return response.data;

    // Returning mock data for development
    return {
      assignments: [
        {
          id: 'as1',
          caseId: 'c1',
          role: 'PRIMARY',
          assignedAt: '2023-11-20T10:00:00Z',
          case: {
            id: 'c1',
            caseReference: 'CASE-4928',
            treatmentType: 'Heart Bypass Surgery',
            status: 'ACTIVE',
            patient: {
              name: 'John Doe',
              country: 'USA',
            },
          },
        },
        {
          id: 'as2',
          caseId: 'c2',
          role: 'CONSULTANT',
          assignedAt: '2023-11-19T14:30:00Z',
          case: {
            id: 'c2',
            caseReference: 'CASE-3321',
            treatmentType: 'Valve Replacement',
            status: 'PENDING',
            patient: {
              name: 'Jane Smith',
              country: 'UK',
            },
          },
        },
      ],
    };
  },

  /**
   * Get testimonials for a doctor
   */
  getTestimonials: async (id: string): Promise<{
    testimonials: Array<{
      id: string;
      patientName: string;
      rating: number;
      title: string | null;
      content: string;
      treatmentType: string | null;
      treatmentDate: string | null;
      isVerified: boolean;
      isPublished: boolean;
      createdAt: string;
    }>;
  }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get(`/api/hospital/doctors/${id}/testimonials`);
    // return response.data;

    // Returning mock data for development
    return {
      testimonials: [
        {
          id: 't1',
          patientName: 'Jane Smith',
          rating: 5,
          title: 'Life changing experience',
          content: 'Dr. Wilson and his team provided exceptional care throughout my bypass surgery. I am forever grateful.',
          treatmentType: 'Heart Bypass Surgery',
          treatmentDate: '2023-10-15',
          isVerified: true,
          isPublished: true,
          createdAt: '2023-10-20T10:00:00Z',
        },
        {
          id: 't2',
          patientName: 'Robert Brown',
          rating: 4,
          title: 'Professional and caring',
          content: 'Very satisfied with the procedure and the follow-up care.',
          treatmentType: 'Valve Replacement',
          treatmentDate: '2023-09-12',
          isVerified: true,
          isPublished: true,
          createdAt: '2023-09-20T14:30:00Z',
        },
      ],
    };
  },
};
