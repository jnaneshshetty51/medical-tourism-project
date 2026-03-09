/**
 * Hospital App - Departments API Service
 */

import apiClient from './client';

export interface DepartmentDoctor {
    id: string;
    name: string;
    specialization: string;
    avatar: string | null;
    rating: number;
    patientsThisMonth: number;
    isAvailable: boolean;
}

export interface DepartmentCase {
    id: string;
    patientName: string;
    patientCountry: string;
    treatmentType: string;
    status: 'active' | 'completed' | 'pending';
    admissionDate: string;
    assignedDoctor: string;
}

export interface DepartmentStats {
    totalCases: number;
    activeCases: number;
    completedCases: number;
    pendingCases: number;
    totalRevenue: number;
    averageStay: number;
    successRate: number;
    patientSatisfaction: number;
}

export interface MonthlyTrend {
    month: string;
    cases: number;
    revenue: number;
}

export interface DepartmentDetail {
    id: string;
    name: string;
    icon: string;
    color: string;
    description: string;
    headOfDepartment: string;
    stats: DepartmentStats;
    doctors: DepartmentDoctor[];
    recentCases: DepartmentCase[];
    monthlyTrends: MonthlyTrend[];
    specialties: string[];
    facilities: string[];
}

export const departmentsService = {
    /**
     * Get department detail by ID (slugified specialty name)
     */
    getDepartmentById: async (id: string): Promise<DepartmentDetail | null> => {
        const response = await apiClient.get<{ department: DepartmentDetail }>(
            `/api/hospital/departments/${id}`
        );
        return response.data.department ?? null;
    },

    /**
     * Get all departments summary
     */
    getAllDepartments: async (): Promise<DepartmentDetail[]> => {
        const response = await apiClient.get<{ departments: DepartmentDetail[] }>(
            '/api/hospital/departments'
        );
        return response.data.departments ?? [];
    },
};
