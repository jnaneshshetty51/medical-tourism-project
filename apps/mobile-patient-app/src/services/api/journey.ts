/**
 * Patient App - Journey API Service
 */

import apiClient from './client';

export interface JourneyMilestone {
  id: string;
  caseId: string;
  title: string;
  description: string;
  status: string;
  expectedDate: string | null;
  actualDate: string | null;
  isCritical: boolean;
  isDelayed: boolean;
  delayDays: number;
  displayOrder: number;
}

export interface JourneyTimelineItem {
  id: string;
  type: 'case' | 'quote' | 'payment' | 'appointment' | 'milestone';
  title: string;
  description: string;
  date: string;
  status: string;
  caseId?: string;
  metadata?: any;
}

export interface JourneyResponse {
  timeline: JourneyTimelineItem[];
  milestones: JourneyMilestone[];
  overallProgress: number;
}

export const journeyService = {
  /**
   * Get patient journey timeline
   */
  getTimeline: async (): Promise<JourneyResponse> => {
    const response = await apiClient.get<JourneyResponse>('/api/patient/journey');
    return response.data;
  },
};
