import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, verifyResourceOwnership, isPatientRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { getUnifiedTimeline } from '@/lib/timeline-utils';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        // Verify API route access
        const accessCheck = verifyApiRouteAccess('/api/patient', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        // Verify user is a patient
        if (!isPatientRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Patient access required' },
                { status: 403 }
            );
        }

        const { id } = await params;

        const caseData = await prisma.case.findUnique({
            where: {
                id: id,
            },
            include: {
                patient: true,
                quotes: {
                    where: {
                        moderationStatus: 'APPROVED',
                    } as any,
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                slug: true,
                                name: true,
                                city: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                medicalOpinions: {
                    where: {
                        status: 'SHARED_WITH_PATIENT',
                    },
                    include: {
                        doctor: {
                            select: {
                                id: true,
                                name: true,
                                specialization: true,
                                medicalDegree: true,
                            },
                        },
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                hospitalAssignments: {
                    where: {
                        status: 'APPROVED',
                    },
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                                gallery: true,
                            }
                        }
                    }
                },
                caseAssignments: {
                    include: {
                        doctor: {
                            select: {
                                id: true,
                                name: true,
                                specialization: true,
                                photoUrl: true,
                                hospitalId: true,
                                yearsExperience: true,
                                medicalDegree: true,
                            }
                        }
                    }
                },
                payments: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                files: {
                    where: { isLatest: true },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                notes: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                history: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                messages: {
                    include: {
                        sender: {
                            select: { id: true, name: true, role: true }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                },
                review: true,
                travelPlan: true,
                travelCoordination: {
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                            },
                        },
                    },
                },
            },
        });

        if (!caseData) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        // Verify the case belongs to the logged-in patient
        if (caseData.patientId !== session!.user!.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const result = {
            ...caseData,
            unifiedTimeline: getUnifiedTimeline(caseData, 'PATIENT')
        };

        // Add Translations if needed
        const preferredLanguage = session!.user!.preferredLanguage || 'en';
        if (preferredLanguage !== 'en') {
            try {
                const { getOrGenerateTranslation } = await import('@/lib/translation');
                const translations = await getOrGenerateTranslation(caseData.id, preferredLanguage);
                if (translations) {
                    (result as any).translatedCarePlan = translations;
                }
            } catch (err) {
                console.error('Translation failed', err);
            }
        }

        return NextResponse.json({ case: result });
    } catch (error) {
        console.error('Error fetching case:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
