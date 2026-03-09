/**
 * Hospital App - Team API Service
 */

import apiClient from './client';

export interface TeamMember {
  id: string;
  userId: string;
  role: string;
  status: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export const teamService = {
  /**
   * Get all team members
   */
  getAll: async () => {
    const response = await apiClient.get('/api/hospital/team');
    return response.data;
  },

  /**
   * Invite team member
   */
  /**
   * Get team member by ID
   */
  getById: async (id: string): Promise<{ member: TeamMember }> => {
    const response = await apiClient.get<{ member: TeamMember }>(`/api/hospital/team/${id}`);
    return response.data;
  },

  /**
   * Update team member status
   */
  updateStatus: async (id: string, status: 'ACTIVE' | 'INACTIVE'): Promise<{ success: boolean }> => {
    const response = await apiClient.patch<{ success: boolean }>(`/api/hospital/team/${id}/status`, { status });
    return response.data;
  },

  /**
   * Get user activity logs
   */
  getActivityLogs: async (userId: string): Promise<ActivityLog[]> => {
    const response = await apiClient.get<{ logs: ActivityLog[] }>('/api/hospital/team/activity', { params: { userId } });
    return response.data.logs || [];
  },

  invite: async (data: { email: string; role: string; name?: string; customMessage?: string }) => {
    const response = await apiClient.post('/api/hospital/team/invite', data);
    return response.data;
  },
};

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  description: string;
  timestamp: string;
  ipAddress?: string;
}
