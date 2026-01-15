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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get('/api/hospital/team');
    // return response.data;

    // Mock Data
    return {
      members: [
        {
          id: 't1',
          role: 'ADMIN',
          status: 'ACTIVE',
          user: {
            id: 'u1',
            name: 'Admin User',
            email: 'admin@hospital.com'
          }
        },
        {
          id: 't2',
          role: 'COORDINATOR',
          status: 'ACTIVE',
          user: {
            id: 'u2',
            name: 'Jane Doe',
            email: 'jane@hospital.com'
          }
        },
        {
          id: 't3',
          role: 'MANAGER',
          status: 'INVITED',
          user: {
            id: 'u3',
            name: 'John Smith',
            email: 'john.smith@hospital.com'
          }
        }
      ]
    };
  },

  /**
   * Invite team member
   */
  /**
   * Get team member by ID
   */
  getById: async (id: string): Promise<{ member: TeamMember }> => {
    // Mock Data
    return {
      member: {
        id,
        userId: 'u' + id,
        role: 'COORDINATOR',
        status: 'ACTIVE',
        user: {
          id: 'u' + id,
          name: 'Jane Doe',
          email: 'jane@hospital.com'
        }
      }
    };
  },

  /**
   * Update team member status
   */
  updateStatus: async (id: string, status: 'ACTIVE' | 'INACTIVE'): Promise<{ success: boolean }> => {
    // const response = await apiClient.patch(`/api/hospital/team/${id}/status`, { status });
    console.log(`Updated member ${id} status to ${status}`);
    return { success: true };
  },

  /**
   * Get user activity logs
   */
  getActivityLogs: async (userId: string): Promise<ActivityLog[]> => {
    // Mock Data
    return [
      {
        id: 'l1',
        userId,
        action: 'LOGIN',
        description: 'Logged in successfully',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        ipAddress: '192.168.1.1'
      },
      {
        id: 'l2',
        userId,
        action: 'CASE_UPDATE',
        description: 'Updated status of Case #123 to "In Treatment"',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'l3',
        userId,
        action: 'QUOTE_SENT',
        description: 'Sent quote for Knee Replacement to Patient ID: p1',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
      }
    ];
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
