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
    const response = await apiClient.get<TestimonialsResponse>('/api/hospital/quality/testimonials', { params });
    return response.data;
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
    const response = await apiClient.get<QualityMetricsResponse>('/api/hospital/quality/metrics', { params });
    return response.data;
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
    const response = await apiClient.post<{ incident: Incident }>('/api/hospital/quality/incidents', data);
    return response.data.incident;
  },

  /**
   * Get incidents
   */
  getIncidents: async (): Promise<Incident[]> => {
    const response = await apiClient.get<{ incidents: Incident[] }>('/api/hospital/quality/incidents');
    return response.data.incidents;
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
