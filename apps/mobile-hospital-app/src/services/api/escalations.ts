/**
 * Hospital App - Escalations API Service
 */

import apiClient from './client';

export type EscalationType = 'PATIENT_ESCALATION' | 'HOSPITAL_ISSUE' | 'DOCTOR_CLARIFICATION' | 'INTERNAL_NOTE';

export type EscalationSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type EscalationStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface Escalation {
  id: string;
  type: EscalationType;
  severity: EscalationSeverity;
  status: EscalationStatus;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  assignedTo?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  relatedCaseId?: string;
  relatedPatientId?: string;
  relatedDoctorId?: string;
  slaDeadline?: string;
  slaStatus?: 'ON_TIME' | 'AT_RISK' | 'BREACHED';
  tags?: string[];
  attachments?: Array<{
    id: string;
    url: string;
    name: string;
    type: string;
  }>;
  notes?: Array<{
    id: string;
    content: string;
    createdAt: string;
    createdBy: {
      id: string;
      name: string;
    };
  }>;
  resolution?: {
    outcome: string;
    notes: string;
    resolvedBy: {
      id: string;
      name: string;
    };
    resolvedAt: string;
  };
  priority: number; // Calculated based on severity and SLA
}

export interface EscalationsResponse {
  escalations: Escalation[];
  total: number;
  unread: number;
}

export interface EscalationFilters {
  type?: EscalationType;
  severity?: EscalationSeverity;
  status?: EscalationStatus;
  search?: string;
}

export const escalationsService = {
  /**
   * Get all escalations with filters
   */
  getAll: async (filters?: EscalationFilters): Promise<EscalationsResponse> => {
    // const response = await apiClient.get<EscalationsResponse>('/api/hospital/escalations', { params: filters });
    // return response.data;

    // Mock Data
    const mockEscalations: Escalation[] = [
      {
        id: '1',
        type: 'PATIENT_ESCALATION',
        severity: 'HIGH',
        status: 'OPEN',
        title: 'Patient complaint about delayed response',
        description: 'Patient has been waiting for 3 days for a response regarding their treatment plan.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 3600000).toISOString(),
        createdBy: {
          id: 'patient1',
          name: 'John Doe',
          email: 'john@example.com',
          role: 'PATIENT',
        },
        assignedTo: {
          id: 'hosp1',
          name: 'Dr. Sarah',
          email: 'sarah@hospital.com',
          role: 'HOSPITAL',
        },
        relatedCaseId: 'case_123',
        relatedPatientId: 'patient1',
        slaDeadline: new Date(Date.now() + 86400000).toISOString(),
        slaStatus: 'AT_RISK',
        tags: ['urgent', 'patient-care'],
        priority: 8,
      },
      {
        id: '2',
        type: 'HOSPITAL_ISSUE',
        severity: 'CRITICAL',
        status: 'IN_PROGRESS',
        title: 'Equipment malfunction in OR-3',
        description: 'Surgical equipment in Operating Room 3 is not functioning properly. Needs immediate attention.',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        updatedAt: new Date(Date.now() - 1800000).toISOString(),
        createdBy: {
          id: 'hosp2',
          name: 'Hospital Admin',
          email: 'admin@hospital.com',
          role: 'HOSPITAL',
        },
        assignedTo: {
          id: 'tech1',
          name: 'Tech Support',
          email: 'tech@hospital.com',
          role: 'HOSPITAL',
        },
        slaDeadline: new Date(Date.now() + 3600000).toISOString(),
        slaStatus: 'AT_RISK',
        tags: ['equipment', 'critical'],
        priority: 10,
        notes: [
          {
            id: 'note1',
            content: 'Technician dispatched to OR-3',
            createdAt: new Date(Date.now() - 1800000).toISOString(),
            createdBy: {
              id: 'tech1',
              name: 'Tech Support',
            },
          },
        ],
      },
      {
        id: '3',
        type: 'DOCTOR_CLARIFICATION',
        severity: 'MEDIUM',
        status: 'OPEN',
        title: 'Clarification needed on patient diagnosis',
        description: 'Dr. Smith needs clarification on the diagnosis report for patient case #456.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        createdBy: {
          id: 'doc1',
          name: 'Dr. Smith',
          email: 'smith@hospital.com',
          role: 'DOCTOR',
        },
        relatedCaseId: 'case_456',
        relatedDoctorId: 'doc1',
        slaDeadline: new Date(Date.now() + 172800000).toISOString(),
        slaStatus: 'ON_TIME',
        tags: ['diagnosis', 'clarification'],
        priority: 5,
      },
      {
        id: '4',
        type: 'INTERNAL_NOTE',
        severity: 'LOW',
        status: 'RESOLVED',
        title: 'Follow-up on patient satisfaction survey',
        description: 'Patient satisfaction survey completed. All feedback positive.',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        resolvedAt: new Date(Date.now() - 86400000).toISOString(),
        createdBy: {
          id: 'hosp1',
          name: 'Quality Team',
          email: 'quality@hospital.com',
          role: 'HOSPITAL',
        },
        relatedCaseId: 'case_789',
        slaDeadline: new Date(Date.now() - 86400000).toISOString(),
        slaStatus: 'ON_TIME',
        tags: ['satisfaction', 'survey'],
        priority: 2,
        resolution: {
          outcome: 'RESOLVED',
          notes: 'All feedback processed and documented.',
          resolvedBy: {
            id: 'hosp1',
            name: 'Quality Team',
          },
          resolvedAt: new Date(Date.now() - 86400000).toISOString(),
        },
      },
      {
        id: '5',
        type: 'PATIENT_ESCALATION',
        severity: 'CRITICAL',
        status: 'OPEN',
        title: 'Emergency: Patient requires immediate attention',
        description: 'Patient experiencing severe complications post-surgery. Immediate medical attention required.',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
        updatedAt: new Date(Date.now() - 1800000).toISOString(),
        createdBy: {
          id: 'patient2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          role: 'PATIENT',
        },
        assignedTo: {
          id: 'hosp1',
          name: 'Emergency Team',
          email: 'emergency@hospital.com',
          role: 'HOSPITAL',
        },
        relatedCaseId: 'case_999',
        relatedPatientId: 'patient2',
        slaDeadline: new Date(Date.now() + 1800000).toISOString(),
        slaStatus: 'AT_RISK',
        tags: ['emergency', 'critical', 'post-op'],
        priority: 10,
      },
    ];

    let filtered = [...mockEscalations];

    if (filters?.type) {
      filtered = filtered.filter((e) => e.type === filters.type);
    }
    if (filters?.severity) {
      filtered = filtered.filter((e) => e.severity === filters.severity);
    }
    if (filters?.status) {
      filtered = filtered.filter((e) => e.status === filters.status);
    }
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(searchLower) ||
          e.description.toLowerCase().includes(searchLower)
      );
    }

    return {
      escalations: filtered.sort((a, b) => b.priority - a.priority),
      total: filtered.length,
      unread: filtered.filter((e) => e.status === 'OPEN' || e.status === 'IN_PROGRESS').length,
    };
  },

  /**
   * Get escalation by ID
   */
  getById: async (id: string): Promise<Escalation> => {
    // const response = await apiClient.get<Escalation>(`/api/hospital/escalations/${id}`);
    // return response.data;

    // Mock Data
    const mockEscalation: Escalation = {
      id,
      type: 'PATIENT_ESCALATION',
      severity: 'HIGH',
      status: 'OPEN',
      title: 'Patient complaint about delayed response',
      description: 'Patient has been waiting for 3 days for a response regarding their treatment plan.',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
      createdBy: {
        id: 'patient1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'PATIENT',
      },
      assignedTo: {
        id: 'hosp1',
        name: 'Dr. Sarah',
        email: 'sarah@hospital.com',
        role: 'HOSPITAL',
      },
      relatedCaseId: 'case_123',
      relatedPatientId: 'patient1',
      slaDeadline: new Date(Date.now() + 86400000).toISOString(),
      slaStatus: 'AT_RISK',
      tags: ['urgent', 'patient-care'],
      priority: 8,
      notes: [
        {
          id: 'note1',
          content: 'Initial review completed. Assigning to case manager.',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          createdBy: {
            id: 'hosp1',
            name: 'Dr. Sarah',
          },
        },
      ],
    };

    return mockEscalation;
  },

  /**
   * Create new escalation
   */
  create: async (data: {
    type: EscalationType;
    severity: EscalationSeverity;
    title: string;
    description: string;
    relatedCaseId?: string;
    relatedPatientId?: string;
    relatedDoctorId?: string;
    tags?: string[];
  }): Promise<Escalation> => {
    // const response = await apiClient.post<Escalation>('/api/hospital/escalations', data);
    // return response.data;

    const newEscalation: Escalation = {
      id: Date.now().toString(),
      ...data,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: {
        id: 'current_user',
        name: 'Current User',
        email: 'user@hospital.com',
        role: 'HOSPITAL',
      },
      priority: data.severity === 'CRITICAL' ? 10 : data.severity === 'HIGH' ? 8 : data.severity === 'MEDIUM' ? 5 : 2,
      slaDeadline: new Date(Date.now() + (data.severity === 'CRITICAL' ? 3600000 : data.severity === 'HIGH' ? 86400000 : 172800000)).toISOString(),
      slaStatus: 'ON_TIME',
    };

    return newEscalation;
  },

  /**
   * Update escalation
   */
  update: async (id: string, data: Partial<Escalation>): Promise<Escalation> => {
    // const response = await apiClient.patch<Escalation>(`/api/hospital/escalations/${id}`, data);
    // return response.data;

    const existing = await escalationsService.getById(id);
    return {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
  },

  /**
   * Add note to escalation
   */
  addNote: async (id: string, content: string): Promise<Escalation> => {
    // const response = await apiClient.post(`/api/hospital/escalations/${id}/notes`, { content });
    // return response.data;

    const existing = await escalationsService.getById(id);
    const newNote = {
      id: Date.now().toString(),
      content,
      createdAt: new Date().toISOString(),
      createdBy: {
        id: 'current_user',
        name: 'Current User',
      },
    };

    return {
      ...existing,
      notes: [...(existing.notes || []), newNote],
      updatedAt: new Date().toISOString(),
    };
  },

  /**
   * Resolve escalation
   */
  resolve: async (id: string, outcome: string, notes: string): Promise<Escalation> => {
    // const response = await apiClient.post(`/api/hospital/escalations/${id}/resolve`, { outcome, notes });
    // return response.data;

    const existing = await escalationsService.getById(id);
    return {
      ...existing,
      status: 'RESOLVED',
      resolvedAt: new Date().toISOString(),
      resolution: {
        outcome,
        notes,
        resolvedBy: {
          id: 'current_user',
          name: 'Current User',
        },
        resolvedAt: new Date().toISOString(),
      },
      updatedAt: new Date().toISOString(),
    };
  },

  /**
   * Assign escalation
   */
  assign: async (id: string, userId: string): Promise<Escalation> => {
    // const response = await apiClient.post(`/api/hospital/escalations/${id}/assign`, { userId });
    // return response.data;

    const existing = await escalationsService.getById(id);
    return {
      ...existing,
      assignedTo: {
        id: userId,
        name: 'Assigned User',
        email: 'assigned@hospital.com',
        role: 'HOSPITAL',
      },
      updatedAt: new Date().toISOString(),
    };
  },
};
