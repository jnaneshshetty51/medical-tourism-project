
export type TimelineEventType = 'STATUS' | 'CHAT' | 'DOCUMENT' | 'NOTE' | 'PAYMENT' | 'TASK' | 'SYSTEM' | 'CLINICAL';

export interface TimelineEvent {
    id: string;
    type: TimelineEventType;
    action: string;
    details: string;
    performedBy: {
        name: string | null;
        role: string | null;
    } | string | null;
    createdAt: Date;
    metadata?: any;
}

export function getUnifiedTimeline(caseData: any, role: 'ADMIN' | 'PATIENT' | 'HOSPITAL' | 'DOCTOR'): TimelineEvent[] {
    const events: TimelineEvent[] = [];

    // 1. Add History Events (Status changes, basic logs)
    if (caseData.history) {
        caseData.history.forEach((h: any) => {
            events.push({
                id: h.id,
                type: 'STATUS',
                action: h.action,
                details: h.details || '',
                performedBy: h.performedBy || 'SYSTEM',
                createdAt: new Date(h.createdAt),
            });
        });
    }

    // 2. Add Messages (filtered by role)
    if (caseData.messages) {
        caseData.messages.forEach((m: any) => {
            // RBAC: For now, assume patient sees Patient-Admin chat, Hospital sees Hospital-Admin
            // In a more complex setup, we might have channel-based filtering.
            events.push({
                id: m.id,
                type: 'CHAT',
                action: 'New Message',
                details: m.content,
                performedBy: {
                    name: m.sender?.name || 'User',
                    role: m.sender?.role || 'Unknown'
                },
                createdAt: new Date(m.createdAt),
                metadata: {
                    attachments: m.attachments ? JSON.parse(m.attachments) : null
                }
            });
        });
    }

    // 3. Add Documents (filtered by visibility)
    if (caseData.files) {
        caseData.files.forEach((f: any) => {
            let visible = false;
            if (role === 'ADMIN') visible = f.visibleToAdmin;
            if (role === 'PATIENT') visible = f.visibleToPatient;
            if (role === 'HOSPITAL' || role === 'DOCTOR') visible = f.visibleToHospital;

            if (visible) {
                events.push({
                    id: f.id,
                    type: 'DOCUMENT',
                    action: 'Document Uploaded',
                    details: f.name,
                    performedBy: f.uploadedBy || 'User',
                    createdAt: new Date(f.createdAt),
                    metadata: {
                        url: f.url,
                        category: f.category,
                        type: f.type
                    }
                });
            }
        });
    }

    // 4. Add Notes (Medical Opinion / Treatment Plan)
    if (caseData.hospitalAssignments) {
        caseData.hospitalAssignments.forEach((ha: any) => {
            if (ha.medicalOpinion || ha.treatmentPlan) {
                // Determine if this specific response is visible to the role
                // Usually Approved opinions are visible to patients
                const isApproved = ha.status === 'APPROVED';

                if (role === 'ADMIN' || (role === 'PATIENT' && isApproved) || (role === 'HOSPITAL' || role === 'DOCTOR')) {
                    if (ha.medicalOpinion) {
                        events.push({
                            id: `ha-mo-${ha.id}`,
                            type: 'CLINICAL',
                            action: 'Medical Opinion',
                            details: ha.medicalOpinion,
                            performedBy: ha.hospital?.name || 'Hospital',
                            createdAt: new Date(ha.updatedAt),
                        });
                    }
                    if (ha.treatmentPlan) {
                        events.push({
                            id: `ha-tp-${ha.id}`,
                            type: 'CLINICAL',
                            action: 'Treatment Plan',
                            details: ha.treatmentPlan,
                            performedBy: ha.hospital?.name || 'Hospital',
                            createdAt: new Date(ha.updatedAt),
                        });
                    }
                }
            }
        });
    }

    // 5. Add Payments
    if (caseData.payments) {
        caseData.payments.forEach((p: any) => {
            if (p.status === 'PAID' || p.status === 'SUCCESS' || role === 'ADMIN') {
                events.push({
                    id: p.id,
                    type: 'PAYMENT',
                    action: `Payment ${p.status}`,
                    details: `${p.currency} ${p.amount} for ${p.label || 'TREATMENT'}`,
                    performedBy: 'SYSTEM',
                    createdAt: new Date(p.createdAt),
                    metadata: {
                        status: p.status,
                        amount: p.amount
                    }
                });
            }
        });
    }

    // Sort by date descending
    return events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
