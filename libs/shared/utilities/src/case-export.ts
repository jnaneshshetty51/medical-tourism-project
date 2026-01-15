export interface ExportOptions {
    format: 'json' | 'csv' | 'pdf';
    includeSensitive: boolean;
    purpose: 'general' | 'legal' | 'audit' | 'insurance';
    exportedBy: string;
    exportedAt: Date;
}

export interface CaseExportData {
    case: any;
    patient: any;
    medical: any;
    communication: any;
    financial: any;
    documents: any;
    timeline: any;
    metadata: {
        exportedAt: string;
        exportedBy: string;
        format: string;
        purpose: string;
        version: string;
    };
}

/**
 * Generate comprehensive case export
 */
export async function generateCaseExport(
    caseData: any,
    options: ExportOptions
): Promise<string | object> {
    const { format, includeSensitive, purpose, exportedBy, exportedAt } = options;

    // Parse JSON fields
    const medicalInfo = caseData.medicalInfo ? JSON.parse(caseData.medicalInfo) : null;
    const documents = caseData.documents ? JSON.parse(caseData.documents) : [];

    // Build export data structure
    const exportData: CaseExportData = {
        case: {
            id: caseData.id,
            status: caseData.status,
            treatmentType: caseData.treatmentType,
            destinationCity: caseData.destinationCity,
            destinationCountry: caseData.destinationCountry,
            source: caseData.source,
            createdAt: caseData.createdAt,
            updatedAt: caseData.updatedAt,
            assignedTo: caseData.assignedTo
                ? {
                      name: caseData.assignedTo.name,
                      email: caseData.assignedTo.email,
                  }
                : null,
        },
        patient: {
            name: caseData.patient?.user?.name || 'N/A',
            email: includeSensitive ? (caseData.patient?.user?.email || 'N/A') : '[REDACTED]',
            phone: includeSensitive ? (caseData.patient?.user?.phone || 'N/A') : '[REDACTED]',
            country: caseData.patient?.user?.country || 'N/A',
            city: caseData.patient?.user?.city || 'N/A',
            dateOfBirth: includeSensitive
                ? (caseData.patient?.user?.dateOfBirth || 'N/A')
                : '[REDACTED]',
            gender: caseData.patient?.user?.gender || 'N/A',
            medicalHistory:
                includeSensitive && caseData.patient?.medicalHistory
                    ? JSON.parse(caseData.patient.medicalHistory)
                    : null,
        },
        medical: {
            medicalInfo: medicalInfo,
            medicalOpinions:
                caseData.medicalOpinions?.map((opinion: any) => ({
                    providedBy: opinion.providedBy,
                    specialization: opinion.specialization,
                    clinicalAssessment: opinion.clinicalAssessment,
                    diagnosis: opinion.diagnosis,
                    treatmentRecommendation: opinion.treatmentRecommendation,
                    urgency: opinion.urgency,
                    status: opinion.status,
                    createdAt: opinion.createdAt,
                    doctor: opinion.doctor
                        ? {
                              name: opinion.doctor.name,
                              specialization: opinion.doctor.specialization,
                          }
                        : null,
                    hospital: opinion.hospital
                        ? {
                              name: opinion.hospital.name,
                          }
                        : null,
                })) || [],
            assignedDoctors:
                caseData.caseAssignments?.map((assignment: any) => ({
                    doctorName: assignment.doctor?.name,
                    specialization: assignment.doctor?.specialization,
                    role: assignment.role,
                    status: assignment.status,
                    assignedAt: assignment.assignedAt,
                })) || [],
        },
        communication: {
            messages:
                caseData.messages?.map((msg: any) => ({
                    sender: msg.sender?.name || 'System',
                    role: msg.sender?.role || 'SYSTEM',
                    content: msg.content,
                    createdAt: msg.createdAt,
                })) || [],
            notes:
                caseData.notes?.map((note: any) => ({
                    content: note.content,
                    createdBy: note.createdBy || 'System',
                    createdAt: note.createdAt,
                })) || [],
            history:
                caseData.history?.map((hist: any) => ({
                    action: hist.action,
                    details: hist.details,
                    performedBy: hist.performedBy,
                    createdAt: hist.createdAt,
                })) || [],
        },
        financial: {
            quotes:
                caseData.quotes?.map((quote: any) => ({
                    procedureName: quote.procedureName,
                    hospital: quote.hospital?.name || 'N/A',
                    costMin: quote.costMin,
                    costMax: quote.costMax,
                    currency: quote.currency,
                    status: quote.status,
                    acceptedAt: quote.acceptedAt,
                    createdAt: quote.createdAt,
                })) || [],
            payments:
                caseData.payments?.map((payment: any) => ({
                    amount: payment.amount,
                    currency: payment.currency,
                    type: payment.type,
                    status: payment.status,
                    label: payment.label,
                    description: payment.description,
                    createdAt: payment.createdAt,
                    refunds:
                        payment.refunds?.map((refund: any) => ({
                            amount: refund.amount,
                            status: refund.status,
                            reason: refund.reason,
                            createdAt: refund.createdAt,
                        })) || [],
                })) || [],
            totalPaid:
                caseData.payments
                    ?.filter((p: any) => p.status === 'SUCCESS')
                    .reduce((sum: number, p: any) => sum + p.amount, 0) || 0,
        },
        documents: {
            files:
                caseData.files?.map((file: any) => ({
                    name: file.name,
                    type: file.type,
                    url: includeSensitive ? file.url : '[REDACTED]',
                    uploadedBy: file.uploadedBy,
                    uploadedAt: file.uploadedAt,
                })) || [],
            caseDocuments: documents.map((doc: any) => ({
                name: doc.name,
                type: doc.type,
                url: includeSensitive ? doc.url : '[REDACTED]',
                uploadedBy: doc.uploadedBy,
                uploadedAt: doc.uploadedAt,
            })),
        },
        timeline: {
            events: [
                ...(caseData.history?.map((h: any) => ({
                    type: 'history',
                    date: h.createdAt,
                    action: h.action,
                    details: h.details,
                    performedBy: h.performedBy,
                })) || []),
                ...(caseData.messages?.map((m: any) => ({
                    type: 'message',
                    date: m.createdAt,
                    sender: m.sender?.name || 'System',
                    content: m.content,
                })) || []),
                ...(caseData.payments?.map((p: any) => ({
                    type: 'payment',
                    date: p.createdAt,
                    amount: `${p.currency} ${p.amount}`,
                    status: p.status,
                })) || []),
            ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        },
        metadata: {
            exportedAt: exportedAt.toISOString(),
            exportedBy: exportedBy,
            format: format,
            purpose: purpose,
            version: '1.0',
        },
    };

    // Format based on requested format
    if (format === 'json') {
        return exportData;
    } else if (format === 'csv') {
        return generateCSV(exportData);
    } else if (format === 'pdf') {
        return generatePDF(exportData);
    }

    return exportData;
}

/**
 * Generate CSV format
 */
function generateCSV(data: CaseExportData): string {
    const lines: string[] = [];

    // Header
    lines.push('CASE EXPORT REPORT');
    lines.push(`Exported: ${data.metadata.exportedAt}`);
    lines.push(`Exported By: ${data.metadata.exportedBy}`);
    lines.push(`Purpose: ${data.metadata.purpose}`);
    lines.push('');

    // Case Information
    lines.push('=== CASE INFORMATION ===');
    lines.push(`Case ID,${data.case.id}`);
    lines.push(`Status,${data.case.status}`);
    lines.push(`Treatment Type,${data.case.treatmentType || 'N/A'}`);
    lines.push(`Destination,${data.case.destinationCity || 'N/A'}`);
    lines.push(`Created At,${data.case.createdAt}`);
    lines.push('');

    // Patient Information
    lines.push('=== PATIENT INFORMATION ===');
    lines.push(`Name,${data.patient.name}`);
    lines.push(`Email,${data.patient.email}`);
    lines.push(`Phone,${data.patient.phone}`);
    lines.push(`Country,${data.patient.country}`);
    lines.push(`City,${data.patient.city}`);
    lines.push('');

    // Financial Information
    lines.push('=== FINANCIAL INFORMATION ===');
    lines.push(`Total Paid,${data.financial.totalPaid}`);
    lines.push('');
    lines.push('Quotes:');
    lines.push('Procedure,Hospital,Cost Min,Cost Max,Currency,Status');
    data.financial.quotes.forEach((quote: any) => {
        lines.push(
            `"${quote.procedureName}","${quote.hospital}",${quote.costMin},${quote.costMax},"${quote.currency}","${quote.status}"`
        );
    });

    return lines.join('\n');
}

/**
 * Generate PDF format (returns HTML that can be converted to PDF)
 */
function generatePDF(data: CaseExportData): string {
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Case Export - ${data.case.id}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; }
        h2 { color: #666; margin-top: 30px; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .metadata { background: #f9f9f9; padding: 10px; margin: 20px 0; }
    </style>
</head>
<body>
    <h1>Case Export Report</h1>
    <div class="metadata">
        <p><strong>Case ID:</strong> ${data.case.id}</p>
        <p><strong>Exported:</strong> ${data.metadata.exportedAt}</p>
        <p><strong>Exported By:</strong> ${data.metadata.exportedBy}</p>
        <p><strong>Purpose:</strong> ${data.metadata.purpose}</p>
    </div>
    <h2>Patient Information</h2>
    <table>
        <tr><th>Name</th><td>${data.patient.name}</td></tr>
        <tr><th>Email</th><td>${data.patient.email}</td></tr>
        <tr><th>Country</th><td>${data.patient.country}</td></tr>
    </table>
    <h2>Financial Information</h2>
    <p><strong>Total Paid:</strong> ${data.financial.totalPaid}</p>
</body>
</html>
    `;

    return html;
}
