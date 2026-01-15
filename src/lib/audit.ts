import { prisma } from '@medical-tourism-project/shared-utilities';
import { headers } from 'next/headers';

export const logAudit = async (
    userId: string | undefined,
    action: string,
    resource: string,
    resourceId?: string,
    details?: any
) => {
    try {
        const headersList = await headers();
        const ipAddress = headersList.get('x-forwarded-for') || 'unknown';
        const userAgent = headersList.get('user-agent') || 'unknown';

        await prisma.auditLog.create({
            data: {
                userId,
                action,
                resource,
                resourceId,
                details: details ? JSON.stringify(details) : undefined,
                ipAddress,
                userAgent
            }
        });
    } catch (error) {
        console.error('Failed to create audit log:', error);
    }
};
