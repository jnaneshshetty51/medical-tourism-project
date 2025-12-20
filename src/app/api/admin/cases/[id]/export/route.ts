import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin, isSuperAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { generateCaseExport } from '@/lib/case-export';

/**
 * GET /api/admin/cases/[id]/export
 * Export complete case history in structured format (PDF, CSV, JSON)
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { searchParams } = new URL(request.url);
        const format = searchParams.get('format') || 'json'; // json, csv, pdf
        const includeSensitive = searchParams.get('includeSensitive') === 'true';
        const purpose = searchParams.get('purpose') || 'general'; // general, legal, audit, insurance

        // Check if user has permission for sensitive data
        const canExportSensitive = isSuperAdmin(session) || includeSensitive;

        // Fetch complete case data
        const caseData = await prisma.case.findUnique({
            where: { id },
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                phone: true,
                                country: true,
                                city: true,
                                dateOfBirth: true,
                                gender: true,
                            },
                        },
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                quotes: {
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
                medicalOpinions: {
                    include: {
                        doctor: {
                            select: {
                                id: true,
                                name: true,
                                specialization: true,
                            },
                        },
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                payments: {
                    include: {
                        refunds: true,
                    },
                },
                notes: true,
                history: {
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
                messages: {
                    include: {
                        sender: {
                            select: {
                                id: true,
                                name: true,
                                role: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
                files: {
                    where: { isLatest: true },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                hospitalAssignments: {
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                                city: true,
                            },
                        },
                        createdBy: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                caseAssignments: {
                    include: {
                        doctor: {
                            select: {
                                id: true,
                                name: true,
                                specialization: true,
                            },
                        },
                    },
                },
                travelPlan: true,
                travelCoordination: {
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                review: true,
                compliance: {
                    include: {
                        rule: true,
                    },
                },
            },
        });

        if (!caseData) {
            return NextResponse.json(
                { error: 'Case not found' },
                { status: 404 }
            );
        }

        // Generate export based on format
        const exportData = await generateCaseExport(caseData, {
            format,
            includeSensitive: canExportSensitive,
            purpose,
            exportedBy: session.user?.id || 'system',
            exportedAt: new Date(),
        });

        // Log export in audit trail
        await prisma.auditLog.create({
            data: {
                userId: session.user?.id || null,
                action: 'CASE_EXPORT',
                resource: 'Case',
                resourceId: id,
                details: JSON.stringify({
                    format,
                    includeSensitive: canExportSensitive,
                    purpose,
                    caseId: id,
                    patientName: caseData.patient?.user?.name,
                }),
                ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || null,
                userAgent: request.headers.get('user-agent') || null,
            },
        });

        // Return appropriate response based on format
        if (format === 'json') {
            return NextResponse.json(exportData, {
                headers: {
                    'Content-Disposition': `attachment; filename="case-${id}-export-${new Date().toISOString().split('T')[0]}.json"`,
                },
            });
        } else if (format === 'csv') {
            return new NextResponse(exportData, {
                headers: {
                    'Content-Type': 'text/csv',
                    'Content-Disposition': `attachment; filename="case-${id}-export-${new Date().toISOString().split('T')[0]}.csv"`,
                },
            });
        } else if (format === 'pdf') {
            return new NextResponse(exportData, {
                headers: {
                    'Content-Type': 'application/pdf',
                    'Content-Disposition': `attachment; filename="case-${id}-export-${new Date().toISOString().split('T')[0]}.pdf"`,
                },
            });
        }

        return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
    } catch (error) {
        console.error('Error exporting case:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

