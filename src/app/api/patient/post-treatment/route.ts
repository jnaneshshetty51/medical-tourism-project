import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

function generateReferralCode(name?: string | null) {
    const base = (name || 'ASTRA').replace(/[^A-Z0-9]/gi, '').slice(0, 4).toUpperCase();
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${base}${suffix}`;
}

const parseJsonSafely = (value?: string | null) => {
    if (!value) return [];
    try {
        return JSON.parse(value);
    } catch (error) {
        console.warn('Failed to parse JSON payload in post-treatment route:', error);
        return [];
    }
};

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                name: true,
                referralCode: true,
                referrals: {
                    select: {
                        id: true,
                        status: true,
                        reward: true,
                        createdAt: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        let referralCode = user.referralCode;
        if (!referralCode) {
            referralCode = generateReferralCode(user.name);
            await prisma.user.update({
                where: { id: user.id },
                data: { referralCode },
            });
        }

        const cases = await prisma.case.findMany({
            where: { patientId: user.id },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                status: true,
                treatmentType: true,
                destinationCity: true,
                createdAt: true,
                updatedAt: true,
                quotes: {
                    select: {
                        id: true,
                        procedureName: true,
                        hospital: { select: { name: true, city: true } },
                    },
                },
            },
        });

        const caseIds = cases.map((c) => c.id);

        if (caseIds.length === 0) {
            return NextResponse.json({
                cases: [],
                reviews: [],
                testimonials: [],
                caseClosures: [],
                archives: [],
                revisitPlans: [],
                insuranceClaims: [],
                taxDocuments: [],
                referral: {
                    code: referralCode,
                    totalReferrals: user.referrals.length,
                    completedReferrals: user.referrals.filter((r) => r.status === 'COMPLETED').length,
                    totalRewards: user.referrals.reduce((sum, r) => sum + (r.reward || 0), 0),
                    shareUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com'}/?ref=${referralCode}`,
                    activity: user.referrals,
                },
            });
        }

        const [reviews, testimonials, caseClosures, archives, revisitPlans, insuranceClaims, taxDocuments] = await Promise.all([
            prisma.caseReview.findMany({
                where: { caseId: { in: caseIds } },
                include: {
                    case: {
                        select: { id: true, treatmentType: true, destinationCity: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.patientTestimonial.findMany({
                where: { caseId: { in: caseIds }, patientId: user.id },
                include: {
                    case: {
                        select: { id: true, treatmentType: true, destinationCity: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.caseClosure.findMany({
                where: { caseId: { in: caseIds } },
                include: {
                    case: {
                        select: { id: true, treatmentType: true, destinationCity: true, status: true },
                    },
                },
                orderBy: { updatedAt: 'desc' },
            }),
            prisma.medicalRecordArchive.findMany({
                where: { caseId: { in: caseIds } },
                include: {
                    case: {
                        select: { id: true, treatmentType: true, destinationCity: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.revisitPlan.findMany({
                where: { caseId: { in: caseIds } },
                include: {
                    case: {
                        select: { id: true, treatmentType: true, destinationCity: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.insuranceClaim.findMany({
                where: { caseId: { in: caseIds } },
                include: {
                    case: {
                        select: { id: true, treatmentType: true, destinationCity: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.taxDocument.findMany({
                where: { caseId: { in: caseIds } },
                include: {
                    case: {
                        select: { id: true, treatmentType: true, destinationCity: true },
                    },
                },
                orderBy: { requestedAt: 'desc' },
            }),
        ]);

        return NextResponse.json({
            cases,
            reviews,
            testimonials,
            caseClosures: caseClosures.map((closure) => ({
                ...closure,
                documents: parseJsonSafely(closure.documents),
            })),
            archives,
            revisitPlans,
            insuranceClaims: insuranceClaims.map((claim) => ({
                ...claim,
                documents: parseJsonSafely(claim.documents),
            })),
            taxDocuments,
            referral: {
                code: referralCode,
                totalReferrals: user.referrals.length,
                completedReferrals: user.referrals.filter((r) => r.status === 'COMPLETED').length,
                totalRewards: user.referrals.reduce((sum, r) => sum + (r.reward || 0), 0),
                shareUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://astraveda.com'}/?ref=${referralCode}`,
                activity: user.referrals,
            },
        });
    } catch (error) {
        console.error('Error loading post-treatment data:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

