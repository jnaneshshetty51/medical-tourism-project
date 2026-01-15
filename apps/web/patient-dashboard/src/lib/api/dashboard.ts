/**
 * Patient Dashboard API Service
 */

import { apiClient } from './client';

export interface Appointment {
  id: string;
  date: string;
  time: string;
  doctorName: string;
  hospitalName: string;
  type: string;
  status: 'UPCOMING' | 'COMPLETED' | 'CANCELLED';
}

export interface TreatmentStatus {
  caseId: string;
  treatmentType: string;
  currentStage: string;
  progress: number;
  nextStep?: string;
  estimatedCompletion?: string;
}

export interface Message {
  id: string;
  from: string;
  fromType: 'HOSPITAL' | 'DOCTOR';
  subject: string;
  preview: string;
  timestamp: string;
  unread: boolean;
}

export interface DocumentRequest {
  id: string;
  documentType: string;
  requestedBy: string;
  dueDate: string;
  status: 'PENDING' | 'SUBMITTED' | 'APPROVED';
}

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  dueDate: string;
  description: string;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
}

export interface TravelStatus {
  caseId: string;
  destination: string;
  departureDate?: string;
  returnDate?: string;
  status: 'PLANNING' | 'BOOKED' | 'IN_TRANSIT' | 'COMPLETED';
  flightDetails?: {
    flightNumber: string;
    departure: string;
    arrival: string;
  };
}

export interface DashboardData {
  upcomingAppointments: Appointment[];
  treatmentStatus: TreatmentStatus[];
  messages: Message[];
  documentRequests: DocumentRequest[];
  paymentsDue: Payment[];
  travelStatus: TravelStatus[];
}

export const dashboardService = {
  getDashboardData: async (): Promise<DashboardData> => {
    try {
      return await apiClient.get<DashboardData>('/api/patient/dashboard');
    } catch (error) {
      // Mock data for development
      return {
        upcomingAppointments: [
          {
            id: '1',
            date: '2024-01-20',
            time: '10:00 AM',
            doctorName: 'Dr. Sarah Johnson',
            hospitalName: 'Apollo Hospitals',
            type: 'Consultation',
            status: 'UPCOMING',
          },
          {
            id: '2',
            date: '2024-01-25',
            time: '2:00 PM',
            doctorName: 'Dr. Michael Chen',
            hospitalName: 'Fortis Healthcare',
            type: 'Follow-up',
            status: 'UPCOMING',
          },
        ],
        treatmentStatus: [
          {
            caseId: 'case_123',
            treatmentType: 'Cardiac Surgery',
            currentStage: 'Pre-Treatment',
            progress: 45,
            nextStep: 'Complete pre-surgery tests',
            estimatedCompletion: '2024-02-15',
          },
        ],
        messages: [
          {
            id: '1',
            from: 'Apollo Hospitals',
            fromType: 'HOSPITAL',
            subject: 'Pre-surgery Instructions',
            preview: 'Please review the pre-surgery instructions...',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            unread: true,
          },
          {
            id: '2',
            from: 'Dr. Sarah Johnson',
            fromType: 'DOCTOR',
            subject: 'Test Results Review',
            preview: 'Your test results are ready for review...',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            unread: true,
          },
        ],
        documentRequests: [
          {
            id: '1',
            documentType: 'Medical History',
            requestedBy: 'Apollo Hospitals',
            dueDate: '2024-01-18',
            status: 'PENDING',
          },
          {
            id: '2',
            documentType: 'Insurance Card',
            requestedBy: 'Dr. Sarah Johnson',
            dueDate: '2024-01-19',
            status: 'PENDING',
          },
        ],
        paymentsDue: [
          {
            id: '1',
            amount: 5000,
            currency: 'USD',
            dueDate: '2024-01-20',
            description: 'Initial Consultation Fee',
            status: 'PENDING',
          },
          {
            id: '2',
            amount: 15000,
            currency: 'USD',
            dueDate: '2024-01-25',
            description: 'Surgery Deposit',
            status: 'PENDING',
          },
        ],
        travelStatus: [
          {
            caseId: 'case_123',
            destination: 'New Delhi, India',
            departureDate: '2024-02-01',
            returnDate: '2024-02-20',
            status: 'PLANNING',
            flightDetails: {
              flightNumber: 'AI 101',
              departure: '2024-02-01 10:00 AM',
              arrival: '2024-02-01 11:30 PM',
            },
          },
        ],
      };
    }
  },
};
