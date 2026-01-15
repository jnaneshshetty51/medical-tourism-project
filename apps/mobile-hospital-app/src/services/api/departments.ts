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

// Mock data for departments
const departmentDetails: Record<string, DepartmentDetail> = {
    cardiology: {
        id: 'cardiology',
        name: 'Cardiology',
        icon: 'heart',
        color: '#E91E63',
        description: 'World-class cardiac care with state-of-the-art technology for heart disease diagnosis and treatment, including bypass surgery, angioplasty, and heart transplants.',
        headOfDepartment: 'Dr. Rajesh Kapoor',
        stats: {
            totalCases: 42,
            activeCases: 12,
            completedCases: 28,
            pendingCases: 2,
            totalRevenue: 125000,
            averageStay: 5.2,
            successRate: 98.5,
            patientSatisfaction: 4.8,
        },
        doctors: [
            { id: '1', name: 'Dr. Rajesh Kapoor', specialization: 'Interventional Cardiology', avatar: null, rating: 4.9, patientsThisMonth: 18, isAvailable: true },
            { id: '2', name: 'Dr. Meera Sharma', specialization: 'Cardiac Surgery', avatar: null, rating: 4.8, patientsThisMonth: 12, isAvailable: true },
            { id: '3', name: 'Dr. Vikram Patel', specialization: 'Electrophysiology', avatar: null, rating: 4.7, patientsThisMonth: 8, isAvailable: false },
            { id: '4', name: 'Dr. Anita Reddy', specialization: 'Heart Failure', avatar: null, rating: 4.9, patientsThisMonth: 10, isAvailable: true },
        ],
        recentCases: [
            { id: 'C001', patientName: 'John Wilson', patientCountry: 'USA', treatmentType: 'Bypass Surgery', status: 'active', admissionDate: '2026-01-10', assignedDoctor: 'Dr. Meera Sharma' },
            { id: 'C002', patientName: 'Emma Thompson', patientCountry: 'UK', treatmentType: 'Angioplasty', status: 'completed', admissionDate: '2026-01-08', assignedDoctor: 'Dr. Rajesh Kapoor' },
            { id: 'C003', patientName: 'Hans Mueller', patientCountry: 'Germany', treatmentType: 'Valve Replacement', status: 'active', admissionDate: '2026-01-11', assignedDoctor: 'Dr. Vikram Patel' },
        ],
        monthlyTrends: [
            { month: 'Aug', cases: 32, revenue: 95000 },
            { month: 'Sep', cases: 35, revenue: 105000 },
            { month: 'Oct', cases: 38, revenue: 112000 },
            { month: 'Nov', cases: 40, revenue: 118000 },
            { month: 'Dec', cases: 42, revenue: 125000 },
        ],
        specialties: ['Bypass Surgery', 'Angioplasty', 'Valve Replacement', 'Heart Transplant', 'Pacemaker Implantation'],
        facilities: ['24/7 Cardiac ICU', 'Advanced Cath Lab', 'Cardiac Rehabilitation Center', 'Non-invasive Cardiac Lab'],
    },
    orthopedics: {
        id: 'orthopedics',
        name: 'Orthopedics',
        icon: 'accessibility',
        color: '#2196F3',
        description: 'Comprehensive orthopedic care specializing in joint replacements, sports injuries, spine surgery, and trauma care with minimally invasive techniques.',
        headOfDepartment: 'Dr. Suresh Kumar',
        stats: {
            totalCases: 35,
            activeCases: 8,
            completedCases: 25,
            pendingCases: 2,
            totalRevenue: 98000,
            averageStay: 4.5,
            successRate: 97.2,
            patientSatisfaction: 4.7,
        },
        doctors: [
            { id: '5', name: 'Dr. Suresh Kumar', specialization: 'Joint Replacement', avatar: null, rating: 4.8, patientsThisMonth: 15, isAvailable: true },
            { id: '6', name: 'Dr. Kavita Singh', specialization: 'Sports Medicine', avatar: null, rating: 4.7, patientsThisMonth: 10, isAvailable: true },
            { id: '7', name: 'Dr. Rohit Verma', specialization: 'Spine Surgery', avatar: null, rating: 4.9, patientsThisMonth: 8, isAvailable: true },
        ],
        recentCases: [
            { id: 'O001', patientName: 'Maria Garcia', patientCountry: 'Spain', treatmentType: 'Hip Replacement', status: 'active', admissionDate: '2026-01-09', assignedDoctor: 'Dr. Suresh Kumar' },
            { id: 'O002', patientName: 'Ahmed Hassan', patientCountry: 'UAE', treatmentType: 'Knee Arthroscopy', status: 'completed', admissionDate: '2026-01-07', assignedDoctor: 'Dr. Kavita Singh' },
        ],
        monthlyTrends: [
            { month: 'Aug', cases: 28, revenue: 78000 },
            { month: 'Sep', cases: 30, revenue: 84000 },
            { month: 'Oct', cases: 32, revenue: 90000 },
            { month: 'Nov', cases: 34, revenue: 94000 },
            { month: 'Dec', cases: 35, revenue: 98000 },
        ],
        specialties: ['Hip Replacement', 'Knee Replacement', 'Spine Surgery', 'Sports Injury', 'Trauma Care'],
        facilities: ['Joint Replacement Suite', 'Arthroscopy Unit', 'Physical Therapy Center', 'Sports Rehabilitation'],
    },
    neurology: {
        id: 'neurology',
        name: 'Neurology',
        icon: 'hardware-chip',
        color: '#9C27B0',
        description: 'Expert neurological care for brain and spine disorders including stroke management, epilepsy treatment, and neurosurgery.',
        headOfDepartment: 'Dr. Priya Nair',
        stats: {
            totalCases: 28,
            activeCases: 6,
            completedCases: 20,
            pendingCases: 2,
            totalRevenue: 110000,
            averageStay: 6.8,
            successRate: 94.5,
            patientSatisfaction: 4.6,
        },
        doctors: [
            { id: '8', name: 'Dr. Priya Nair', specialization: 'Neurosurgery', avatar: null, rating: 4.9, patientsThisMonth: 12, isAvailable: true },
            { id: '9', name: 'Dr. Arun Mehta', specialization: 'Stroke Care', avatar: null, rating: 4.7, patientsThisMonth: 8, isAvailable: false },
            { id: '10', name: 'Dr. Shalini Rao', specialization: 'Epilepsy', avatar: null, rating: 4.8, patientsThisMonth: 6, isAvailable: true },
        ],
        recentCases: [
            { id: 'N001', patientName: 'Robert Brown', patientCountry: 'Australia', treatmentType: 'Brain Tumor Surgery', status: 'active', admissionDate: '2026-01-10', assignedDoctor: 'Dr. Priya Nair' },
            { id: 'N002', patientName: 'Lisa Chen', patientCountry: 'Singapore', treatmentType: 'Spine Surgery', status: 'completed', admissionDate: '2026-01-05', assignedDoctor: 'Dr. Arun Mehta' },
        ],
        monthlyTrends: [
            { month: 'Aug', cases: 22, revenue: 88000 },
            { month: 'Sep', cases: 24, revenue: 95000 },
            { month: 'Oct', cases: 25, revenue: 100000 },
            { month: 'Nov', cases: 27, revenue: 105000 },
            { month: 'Dec', cases: 28, revenue: 110000 },
        ],
        specialties: ['Brain Surgery', 'Spine Surgery', 'Stroke Management', 'Epilepsy Treatment', 'Movement Disorders'],
        facilities: ['Neuro ICU', 'Advanced MRI Suite', 'Gamma Knife Center', 'Neurology Lab'],
    },
    oncology: {
        id: 'oncology',
        name: 'Oncology',
        icon: 'pulse',
        color: '#FF9800',
        description: 'Comprehensive cancer care with advanced chemotherapy, radiation therapy, and surgical oncology services.',
        headOfDepartment: 'Dr. Sanjay Gupta',
        stats: {
            totalCases: 15,
            activeCases: 10,
            completedCases: 4,
            pendingCases: 1,
            totalRevenue: 85000,
            averageStay: 8.5,
            successRate: 89.5,
            patientSatisfaction: 4.5,
        },
        doctors: [
            { id: '11', name: 'Dr. Sanjay Gupta', specialization: 'Medical Oncology', avatar: null, rating: 4.8, patientsThisMonth: 8, isAvailable: true },
            { id: '12', name: 'Dr. Neha Joshi', specialization: 'Surgical Oncology', avatar: null, rating: 4.7, patientsThisMonth: 5, isAvailable: true },
        ],
        recentCases: [
            { id: 'OC001', patientName: 'Sarah Johnson', patientCountry: 'USA', treatmentType: 'Chemotherapy', status: 'active', admissionDate: '2026-01-08', assignedDoctor: 'Dr. Sanjay Gupta' },
            { id: 'OC002', patientName: 'Michael Lee', patientCountry: 'Canada', treatmentType: 'Tumor Removal', status: 'active', admissionDate: '2026-01-11', assignedDoctor: 'Dr. Neha Joshi' },
        ],
        monthlyTrends: [
            { month: 'Aug', cases: 18, revenue: 95000 },
            { month: 'Sep', cases: 17, revenue: 90000 },
            { month: 'Oct', cases: 16, revenue: 88000 },
            { month: 'Nov', cases: 15, revenue: 86000 },
            { month: 'Dec', cases: 15, revenue: 85000 },
        ],
        specialties: ['Chemotherapy', 'Radiation Therapy', 'Surgical Oncology', 'Immunotherapy', 'Bone Marrow Transplant'],
        facilities: ['Oncology Day Care', 'Radiation Therapy Unit', 'BMT Unit', 'Palliative Care'],
    },
};

export const departmentsService = {
    /**
     * Get department detail by ID
     */
    getDepartmentById: async (id: string): Promise<DepartmentDetail | null> => {
        // In a real scenario, this would come from the API
        // const response = await apiClient.get(`/api/hospital/departments/${id}`);
        // return response.data;

        return departmentDetails[id] || null;
    },

    /**
     * Get all departments summary
     */
    getAllDepartments: async (): Promise<DepartmentDetail[]> => {
        return Object.values(departmentDetails);
    },
};
