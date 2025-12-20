'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, Plus, Search, FileText, MessageSquare, Calendar, Users } from 'lucide-react';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description: string;
    action?: {
        label: string;
        href: string;
        icon?: ReactNode;
    };
    secondaryAction?: {
        label: string;
        href: string;
    };
    variant?: 'default' | 'success' | 'info' | 'warning';
}

const defaultIcons = {
    cases: <FileText size={48} />,
    messages: <MessageSquare size={48} />,
    reports: <FileText size={48} />,
    appointments: <Calendar size={48} />,
    patients: <Users size={48} />,
    search: <Search size={48} />,
};

export default function EmptyState({
    icon,
    title,
    description,
    action,
    secondaryAction,
    variant = 'default',
}: EmptyStateProps) {
    return (
        <div className={`${styles.container} ${styles[variant]}`}>
            <div className={styles.content}>
                <div className={styles.iconWrapper}>
                    {icon || defaultIcons.cases}
                </div>
                <h3 className={styles.title}>{title}</h3>
                <p className={styles.description}>{description}</p>
                
                {action && (
                    <div className={styles.actions}>
                        <Link href={action.href} className={styles.primaryAction}>
                            {action.icon || <Plus size={18} />}
                            {action.label}
                            <ArrowRight size={16} />
                        </Link>
                        {secondaryAction && (
                            <Link href={secondaryAction.href} className={styles.secondaryAction}>
                                {secondaryAction.label}
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// Pre-configured empty states for common scenarios
export const EmptyStates = {
    noCases: (role: 'admin' | 'hospital' | 'patient' | 'doctor') => {
        const configs = {
            admin: {
                title: 'No Cases Yet',
                description: 'When patients submit treatment plan requests, they will appear here. You can also create cases manually for existing patients.',
                action: {
                    label: 'Create New Case',
                    href: '/admin/cases/new',
                },
                secondaryAction: {
                    label: 'View Patients',
                    href: '/admin/patients',
                },
            },
            hospital: {
                title: 'No Cases Assigned',
                description: 'You haven\'t been assigned any cases yet. When Admin assigns cases to your hospital, they will appear here. Make sure your hospital profile is complete and active.',
                action: {
                    label: 'View Hospital Profile',
                    href: '/hospital/profile',
                },
                secondaryAction: {
                    label: 'Contact Support',
                    href: '/hospital/support',
                },
            },
            patient: {
                title: 'No Treatment Plans Yet',
                description: 'Start your medical journey by getting a free treatment plan. Our team will review your requirements and connect you with the best hospitals.',
                action: {
                    label: 'Get Treatment Plan',
                    href: '/get-treatment-plan',
                },
                secondaryAction: {
                    label: 'Browse Treatments',
                    href: '/treatments',
                },
            },
            doctor: {
                title: 'No Cases Assigned',
                description: 'You haven\'t been assigned to any cases yet. When hospitals assign cases to you, they will appear here. Make sure your doctor profile is complete and verified.',
                action: {
                    label: 'View Profile',
                    href: '/doctor/profile',
                },
            },
        };
        return configs[role];
    },
    noMessages: (role: 'admin' | 'hospital' | 'patient') => {
        const configs = {
            admin: {
                title: 'No Messages',
                description: 'Messages between patients, hospitals, and doctors will appear here. Communication history helps track case progress and patient support.',
            },
            hospital: {
                title: 'No Messages Yet',
                description: 'When you communicate with patients or doctors about cases, messages will appear here. Start a conversation from any case detail page.',
            },
            patient: {
                title: 'No Messages',
                description: 'Messages from your care team will appear here. You can also send messages directly from your case pages to ask questions or provide updates.',
            },
        };
        return configs[role];
    },
    noReports: {
        title: 'No Reports Available',
        description: 'Medical reports and documents will appear here once uploaded. Patients can upload reports, and hospitals can share diagnostic results.',
        action: {
            label: 'Upload Document',
            href: '#',
        },
    },
    noAppointments: {
        title: 'No Appointments Scheduled',
        description: 'Upcoming appointments and consultations will appear here. Schedule appointments from case detail pages or contact your care team.',
        action: {
            label: 'Schedule Appointment',
            href: '#',
        },
    },
    noQuotes: {
        title: 'No Quotes Received',
        description: 'When hospitals submit quotes for your treatment, they will appear here. Quotes typically arrive within 24-48 hours after case submission.',
    },
    noPayments: {
        title: 'No Payment History',
        description: 'Payment records and transaction history will appear here once payments are made. You can make payments directly from your case pages.',
    },
    noPatients: {
        title: 'No Patients Yet',
        description: 'Patient records will appear here once they register and create cases. Encourage patients to sign up and submit treatment plan requests.',
        action: {
            label: 'View Marketing Tools',
            href: '/admin/marketing',
        },
    },
    noHospitals: {
        title: 'No Hospitals Registered',
        description: 'Hospital partners will appear here once they register. You can also invite hospitals to join the platform.',
        action: {
            label: 'Invite Hospital',
            href: '/admin/hospitals/new',
        },
    },
    noDoctors: {
        title: 'No Doctors Registered',
        description: 'Doctor profiles will appear here once hospitals add them to the platform. Doctors must be verified before they can be assigned to cases.',
        action: {
            label: 'View Verification Queue',
            href: '/admin/doctors/verification',
        },
    },
    noTasks: {
        title: 'All Caught Up!',
        description: 'You have no pending tasks. Great job staying on top of everything! New tasks will appear here as cases are created and assigned.',
        variant: 'success' as const,
    },
    noSearchResults: {
        title: 'No Results Found',
        description: 'Try adjusting your search terms or filters. You can search by case ID, patient name, treatment type, or destination.',
    },
};

// Helper function to create empty state with dynamic href
export function createEmptyStateWithAction(
    baseState: EmptyStateProps,
    actionHref?: string,
    secondaryHref?: string
): EmptyStateProps {
    return {
        ...baseState,
        action: actionHref ? { ...baseState.action, href: actionHref } : baseState.action,
        secondaryAction: secondaryHref ? { ...baseState.secondaryAction, href: secondaryHref } : baseState.secondaryAction,
    };
}

