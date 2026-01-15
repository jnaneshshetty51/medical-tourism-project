/**
 * Hospital App - Quality API Service
 */

import apiClient from './client';

export interface Testimonial {
  id: string;
  patientName: string;
  patientCountry?: string | null;
  patientAge?: number | null;
  rating: number;
  title?: string | null;
  content: string;
  comment?: string | null;
  status: string;
  isFeatured: boolean;
  isVerified: boolean;
  treatmentType: string;
  treatmentDate?: string | null;
  photos: string[];
  videoUrl?: string | null;
  helpfulCount: number;
  viewCount: number;
  notes?: string | null;
  hospitalResponse?: string | null; // Mapped from notes field in API
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
}

export interface TestimonialsResponse {
  testimonials: Testimonial[];
  summary: {
    averageRating: number;
    published: number;
    pending: number;
  };
}

export interface QualityMetric {
  id: string;
  treatmentType: string;
  totalCases: number;
  successfulCases: number;
  successRate: number;
  satisfactionScore: number;
  complicationCount: number;
  periodStart: string;
  periodEnd: string;
}

export interface QualityMetricsResponse {
  metrics: QualityMetric[];
  overall: {
    totalCases: number;
    overallSuccessRate: number;
    averageSatisfaction: number;
    totalComplications: number;
  };
  trends?: {
    successRate: Array<{ period: string; value: number }>;
    satisfaction: Array<{ period: string; value: number }>;
    complications: Array<{ period: string; value: number }>;
  };
  benchmarks?: {
    successRate: number;
    satisfaction: number;
    complicationRate: number;
    recoveryDays: number;
  };
}

export interface TestimonialAnalytics {
  totalTestimonials: number;
  averageRating: number;
  ratingDistribution: {
    rating: number;
    count: number;
  }[];
  statusBreakdown: {
    status: string;
    count: number;
  }[];
  treatmentTypeBreakdown: {
    treatmentType: string;
    count: number;
    averageRating: number;
  }[];
  monthlyTrend: {
    month: string;
    count: number;
    averageRating: number;
  }[];
  engagementMetrics: {
    totalViews: number;
    totalHelpful: number;
    featuredCount: number;
  };
}

export const qualityService = {
  /**
   * Get all testimonials
   */
  getTestimonials: async (params?: {
    status?: string;
  }): Promise<TestimonialsResponse> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<TestimonialsResponse>('/api/hospital/quality/testimonials', { params });
    // return response.data;

    // Returning mock data for development
    return {
      testimonials: [
        {
          id: '1',
          patientName: 'John Smith',
          patientCountry: 'USA',
          patientAge: 45,
          rating: 5,
          title: 'Excellent Care',
          content: 'The doctors and staff were amazing. The procedure went smoothly and I felt well taken care of.',
          status: 'PUBLISHED',
          isFeatured: true,
          isVerified: true,
          treatmentType: 'Cardiac Surgery',
          treatmentDate: '2023-11-15',
          photos: [],
          helpfulCount: 12,
          viewCount: 154,
          hospitalResponse: 'Thank you John! We are glad you had a positive experience.',
          createdAt: '2023-11-20T10:00:00Z',
          updatedAt: '2023-11-20T10:00:00Z',
        },
        {
          id: '2',
          patientName: 'Sarah Wilson',
          patientCountry: 'UK',
          patientAge: 32,
          rating: 4,
          title: 'Great Experience',
          content: 'Very professional clinic. The language barrier was minimal and the facilities are top notch.',
          status: 'PUBLISHED',
          isFeatured: false,
          isVerified: true,
          treatmentType: 'Orthopedics',
          treatmentDate: '2023-10-10',
          photos: [],
          helpfulCount: 8,
          viewCount: 89,
          createdAt: '2023-10-15T14:30:00Z',
          updatedAt: '2023-10-15T14:30:00Z',
        },
      ],
      summary: {
        averageRating: 4.8,
        published: 24,
        pending: 5,
      },
    };
  },

  /**
   * Get testimonial by ID
   */
  getTestimonialById: async (id: string): Promise<{ testimonial: Testimonial }> => {
    const response = await apiClient.get<{ testimonial: Testimonial }>(`/api/hospital/quality/testimonials/${id}`);
    return response.data;
  },

  /**
   * Update testimonial (approve/reject/feature)
   */
  updateTestimonial: async (id: string, data: {
    status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';
    isFeatured?: boolean;
    isVerified?: boolean;
    hospitalResponse?: string;
  }): Promise<{ testimonial: Testimonial }> => {
    const response = await apiClient.put<{ testimonial: Testimonial }>(`/api/hospital/quality/testimonials/${id}`, data);
    return response.data;
  },

  /**
   * Get testimonial analytics
   */
  getTestimonialAnalytics: async (params?: {
    startDate?: string;
    endDate?: string;
    treatmentType?: string;
  }): Promise<TestimonialAnalytics> => {
    const response = await apiClient.get<TestimonialAnalytics>('/api/hospital/quality/testimonials/analytics', { params });
    return response.data;
  },

  /**
   * Get quality metrics
   */
  getMetrics: async (params?: {
    treatmentType?: string;
    includeTrends?: boolean;
    includeBenchmarks?: boolean;
  }): Promise<QualityMetricsResponse> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<QualityMetricsResponse>('/api/hospital/quality/metrics', { params });
    // return response.data;

    // Returning mock data for development
    return {
      metrics: [
        {
          id: '1',
          treatmentType: 'Cardiac Surgery',
          totalCases: 124,
          successfulCases: 121,
          successRate: 97.6,
          satisfactionScore: 4.9,
          complicationCount: 2,
          periodStart: '2023-01-01',
          periodEnd: '2023-12-31',
        },
        {
          id: '2',
          treatmentType: 'Orthopedics',
          totalCases: 156,
          successfulCases: 152,
          successRate: 97.4,
          satisfactionScore: 4.7,
          complicationCount: 3,
          periodStart: '2023-01-01',
          periodEnd: '2023-12-31',
        },
        {
          id: '3',
          treatmentType: 'Neurology',
          totalCases: 84,
          successfulCases: 80,
          successRate: 95.2,
          satisfactionScore: 4.6,
          complicationCount: 4,
          periodStart: '2023-01-01',
          periodEnd: '2023-12-31',
        },
      ],
      overall: {
        totalCases: 364,
        overallSuccessRate: 96.8,
        averageSatisfaction: 4.75,
        totalComplications: 9,
      },
      trends: {
        successRate: [
          { period: '2023-Q1', value: 95.8 },
          { period: '2023-Q2', value: 96.2 },
          { period: '2023-Q3', value: 96.5 },
          { period: '2023-Q4', value: 96.8 },
        ],
        satisfaction: [
          { period: '2023-Q1', value: 4.6 },
          { period: '2023-Q2', value: 4.65 },
          { period: '2023-Q3', value: 4.7 },
          { period: '2023-Q4', value: 4.75 },
        ],
        complications: [
          { period: '2023-Q1', value: 3 },
          { period: '2023-Q2', value: 2 },
          { period: '2023-Q3', value: 2 },
          { period: '2023-Q4', value: 2 },
        ],
      },
      benchmarks: {
        successRate: 94.5,
        satisfaction: 4.5,
        complicationRate: 4.2,
        recoveryDays: 12,
      },
    };
  },

  /**
   * Export quality metrics report
   */
  exportReport: async (params?: {
    treatmentType?: string;
    format?: 'pdf' | 'csv' | 'excel';
    startDate?: string;
    endDate?: string;
  }): Promise<Blob> => {
    const response = await apiClient.get('/api/hospital/quality/metrics/export', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Report an incident
   */
  reportIncident: async (data: Omit<Incident, 'id' | 'createdAt' | 'status'>): Promise<Incident> => {
    // const response = await apiClient.post('/api/hospital/quality/incidents', data);
    // return response.data;
    console.log('Reporting incident:', data);
    return {
      id: Math.random().toString(36).substring(7),
      ...data,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };
  },

  /**
   * Get incidents
   */
  getIncidents: async (): Promise<Incident[]> => {
    // const response = await apiClient.get('/api/hospital/quality/incidents');
    // return response.data;
    return [
      {
        id: '1',
        caseId: '123',
        type: 'SOP_VIOLATION',
        severity: 'MEDIUM',
        description: 'Patient discharge delayed due to missing paperwork.',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: '2',
        caseId: '124',
        type: 'COMPLICATION',
        severity: 'CRITICAL',
        description: 'Post-op infection detected. Immediate intervention required.',
        status: 'ESCALATED',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        platformInterventionRequired: true,
      }
    ];
  }
};

export interface Incident {
  id: string;
  caseId: string;
  type: 'SOP_VIOLATION' | 'ETHICAL_ISSUE' | 'COMPLICATION' | 'OTHER';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  status: 'OPEN' | 'RESOLVED' | 'ESCALATED';
  createdAt: string;
  platformInterventionRequired?: boolean;
}
