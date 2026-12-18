import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET audit logs for admin
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const category = searchParams.get('category');
    const userId = searchParams.get('userId');
    const resourceType = searchParams.get('resourceType');
    const resourceId = searchParams.get('resourceId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const success = searchParams.get('success');
    const search = searchParams.get('search');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20') || 20));

    const skip = (page - 1) * pageSize;

    const where: any = {};

    const groups = [
      ['AUTHENTICATION', ['LOGIN', 'LOGOUT']],
      ['CASE_MANAGEMENT', ['CASE']],
      ['FINANCIAL', ['PAYMENT', 'QUOTE', 'FINANCIAL']],
      ['DATA_ACCESS', ['ACCESS', 'VIEW']],
    ] as const;
    if (category) {
      const group = groups.find(([key]) => key === category);
      const matches = (words: readonly string[]) => words.map(word => ({ action: { contains: word } }));
      if (group) where.AND = [{ OR: matches(group[1]) }];
      else if (category === 'SYSTEM') where.NOT = { OR: groups.flatMap(([, words]) => matches(words)) };
    }

    if (action) {
      where.action = { contains: action };
    }

    if (userId) {
      where.userId = userId;
    }

    if (resourceType) {
      where.resource = { contains: resourceType };
    }

    if (resourceId) {
      where.resourceId = resourceId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    if (success !== null && success !== undefined) {
      // Note: AuditLog model doesn't have a success field, but we can infer from details
      // For now, we'll skip this filter or implement it based on details content
    }

    if (search) {
      where.OR = [
        { action: { contains: search } },
        { resource: { contains: search } },
        { resourceId: { contains: search } },
        { details: { contains: search } },
      ];
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: pageSize,
        skip,
      }),
      prisma.auditLog.count({ where }),
    ]);

    // Transform logs to match the expected format
    const transformedLogs = logs.map((log) => {
      let parsedDetails: any = null;
      try {
        parsedDetails = log.details ? JSON.parse(log.details) : null;
      } catch {
        parsedDetails = null;
      }

      // Map action to category
      let category: string = 'SYSTEM';
      if (log.action.includes('LOGIN') || log.action.includes('LOGOUT')) {
        category = 'AUTHENTICATION';
      } else if (log.action.includes('CASE')) {
        category = 'CASE_MANAGEMENT';
      } else if (log.action.includes('PAYMENT') || log.action.includes('QUOTE') || log.action.includes('FINANCIAL')) {
        category = 'FINANCIAL';
      } else if (log.action.includes('ACCESS') || log.action.includes('VIEW')) {
        category = 'DATA_ACCESS';
      }

      // Determine success from details or default to true
      const success = parsedDetails?.success !== false && !parsedDetails?.error;

      return {
        id: log.id,
        action: log.action,
        category,
        userId: log.userId || '',
        userName: log.user?.name || 'System',
        userEmail: log.user?.email || '',
        userRole: log.user?.role || 'SYSTEM',
        timestamp: log.createdAt.toISOString(),
        ipAddress: log.ipAddress || undefined,
        userAgent: log.userAgent || undefined,
        resourceType: log.resource || undefined,
        resourceId: log.resourceId || undefined,
        resourceName: parsedDetails?.resourceName || log.resourceId || undefined,
        details: parsedDetails || undefined,
        success,
        errorMessage: parsedDetails?.error || parsedDetails?.errorMessage || undefined,
      };
    });

    return NextResponse.json({
      logs: transformedLogs,
      total,
      page,
      pageSize,
      hasMore: skip + logs.length < total,
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}

// GET audit log statistics
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const filters = body.filters || {};

    const where: any = {};

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
      if (filters.endDate) where.createdAt.lte = new Date(filters.endDate);
    }

    const [totalLogs, allLogs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        select: {
          action: true,
          details: true,
          createdAt: true,
        },
      }),
    ]);

    // Calculate stats
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const recentActivity = allLogs.filter(
      (log) => log.createdAt >= last24Hours
    ).length;

    const byCategory: Record<string, number> = {
      AUTHENTICATION: 0,
      DATA_ACCESS: 0,
      CASE_MANAGEMENT: 0,
      FINANCIAL: 0,
      SYSTEM: 0,
    };

    const byAction: Record<string, number> = {};
    let failedActions = 0;

    allLogs.forEach((log) => {
      // Count by action
      byAction[log.action] = (byAction[log.action] || 0) + 1;

      // Determine category
      let category: string = 'SYSTEM';
      if (log.action.includes('LOGIN') || log.action.includes('LOGOUT')) {
        category = 'AUTHENTICATION';
      } else if (log.action.includes('CASE')) {
        category = 'CASE_MANAGEMENT';
      } else if (log.action.includes('PAYMENT') || log.action.includes('QUOTE') || log.action.includes('FINANCIAL')) {
        category = 'FINANCIAL';
      } else if (log.action.includes('ACCESS') || log.action.includes('VIEW')) {
        category = 'DATA_ACCESS';
      }
      byCategory[category] = (byCategory[category] || 0) + 1;

      // Count failures
      try {
        const details = log.details ? JSON.parse(log.details) : null;
        if (details?.error || details?.errorMessage || details?.success === false) {
          failedActions++;
        }
      } catch {
        // Ignore parse errors
      }
    });

    return NextResponse.json({
      totalLogs,
      byCategory,
      byAction,
      recentActivity,
      failedActions,
    });
  } catch (error) {
    console.error('Error fetching audit log stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch audit log stats' },
      { status: 500 }
    );
  }
}
