import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import * as XLSX from 'xlsx';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { dataTypes, format = 'xlsx' } = await request.json();

        if (!dataTypes || !Array.isArray(dataTypes) || dataTypes.length === 0) {
            return NextResponse.json(
                { error: 'dataTypes array is required' },
                { status: 400 }
            );
        }

        const workbook = XLSX.utils.book_new();
        const timestamp = new Date().toISOString().split('T')[0];

        // Export Cases
        if (dataTypes.includes('cases')) {
            const cases = await prisma.case.findMany({
                include: {
                    patient: {
                        include: {
                            user: { select: { name: true, email: true } },
                        },
                    },
                    assignedTo: { select: { name: true } },
                },
                orderBy: { createdAt: 'desc' },
            });

            const casesData = cases.map((c) => ({
                'Case ID': c.id,
                'Patient Name': c.patient?.user?.name || '',
                'Patient Email': c.patient?.user?.email || '',
                'Treatment Type': c.treatmentType || '',
                'Destination City': c.destinationCity || '',
                'Status': c.status,
                'Assigned To': c.assignedTo?.name || 'Unassigned',
                'Source': c.source || '',
                'Created At': new Date(c.createdAt).toLocaleString(),
                'Updated At': new Date(c.updatedAt).toLocaleString(),
            }));

            const casesSheet = XLSX.utils.json_to_sheet(casesData);
            XLSX.utils.book_append_sheet(workbook, casesSheet, 'Cases');
        }

        // Export Patients
        if (dataTypes.includes('patients')) {
            const patients = await prisma.patient.findMany({
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                            phone: true,
                            country: true,
                            city: true,
                            createdAt: true,
                        },
                    },
                },
            });

            const patientsData = patients.map((p) => ({
                'Patient ID': p.id,
                'Name': p.user?.name || '',
                'Email': p.user?.email || '',
                'Phone': p.user?.phone || '',
                'Country': p.user?.country || p.country || '',
                'City': p.user?.city || p.city || '',
                'Age': p.age || '',
                'Gender': p.gender || '',
                'Created At': new Date(p.createdAt).toLocaleString(),
            }));

            const patientsSheet = XLSX.utils.json_to_sheet(patientsData);
            XLSX.utils.book_append_sheet(workbook, patientsSheet, 'Patients');
        }

        // Export Payments
        if (dataTypes.includes('payments')) {
            const payments = await prisma.payment.findMany({
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true, email: true } },
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            });

            const paymentsData = payments.map((p) => ({
                'Payment ID': p.id,
                'Case ID': p.caseId,
                'Patient Name': p.case?.patient?.user?.name || '',
                'Amount': p.amount,
                'Currency': p.currency || 'USD',
                'Status': p.status,
                'Method': p.method || '',
                'Due Date': p.dueDate ? new Date(p.dueDate).toLocaleDateString() : '',
                'Created At': new Date(p.createdAt).toLocaleString(),
            }));

            const paymentsSheet = XLSX.utils.json_to_sheet(paymentsData);
            XLSX.utils.book_append_sheet(workbook, paymentsSheet, 'Payments');
        }

        // Export Quotes
        if (dataTypes.includes('quotes')) {
            const quotes = await prisma.quote.findMany({
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } },
                                },
                            },
                        },
                    },
                    hospital: { select: { name: true } },
                },
                orderBy: { createdAt: 'desc' },
            });

            const quotesData = quotes.map((q) => ({
                'Quote ID': q.id,
                'Case ID': q.caseId,
                'Patient Name': q.case?.patient?.user?.name || '',
                'Procedure': q.procedureName,
                'Cost Min': q.costMin,
                'Cost Max': q.costMax,
                'Currency': q.currency,
                'Hospital': q.hospital?.name || '',
                'Status': q.status,
                'Created At': new Date(q.createdAt).toLocaleString(),
            }));

            const quotesSheet = XLSX.utils.json_to_sheet(quotesData);
            XLSX.utils.book_append_sheet(workbook, quotesSheet, 'Quotes');
        }

        // Export Appointments
        if (dataTypes.includes('appointments')) {
            const appointments = await prisma.appointment.findMany({
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } },
                                },
                            },
                        },
                    },
                    assignedTo: { select: { name: true } },
                },
                orderBy: { date: 'desc' },
            });

            const appointmentsData = appointments.map((a) => ({
                'Appointment ID': a.id,
                'Case ID': a.caseId,
                'Patient Name': a.case?.patient?.user?.name || '',
                'Title': a.title,
                'Date': new Date(a.date).toLocaleString(),
                'Duration': `${a.duration} min`,
                'Type': a.type,
                'Status': a.status,
                'Assigned To': a.assignedTo?.name || '',
                'Created At': new Date(a.createdAt).toLocaleString(),
            }));

            const appointmentsSheet = XLSX.utils.json_to_sheet(appointmentsData);
            XLSX.utils.book_append_sheet(workbook, appointmentsSheet, 'Appointments');
        }

        // Export Documents
        if (dataTypes.includes('documents')) {
            const documents = await prisma.document.findMany({
                include: {
                    case: {
                        include: {
                            patient: {
                                include: {
                                    user: { select: { name: true } },
                                },
                            },
                        },
                    },
                    uploadedBy: { select: { name: true } },
                },
                orderBy: { createdAt: 'desc' },
            });

            const documentsData = documents.map((d) => ({
                'Document ID': d.id,
                'Case ID': d.caseId,
                'Patient Name': d.case?.patient?.user?.name || '',
                'Name': d.name,
                'Type': d.type || '',
                'Uploaded By': d.uploadedBy?.name || '',
                'Expires At': d.expiresAt ? new Date(d.expiresAt).toLocaleDateString() : '',
                'Created At': new Date(d.createdAt).toLocaleString(),
            }));

            const documentsSheet = XLSX.utils.json_to_sheet(documentsData);
            XLSX.utils.book_append_sheet(workbook, documentsSheet, 'Documents');
        }

        // Generate Excel file
        const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        return new NextResponse(excelBuffer, {
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="bulk-export-${timestamp}.xlsx"`,
            },
        });
    } catch (error) {
        console.error('Error exporting bulk data:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

