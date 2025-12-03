import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const timeRange = searchParams.get('range') || '30d';

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        let startDate: Date;
        let endDate: Date = now;

        switch (timeRange) {
            case 'today':
                startDate = new Date(now);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'mtd':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'ytd':
                startDate = new Date(now.getFullYear(), 0, 1);
                startDate.setHours(0, 0, 0, 0);
                break;
            default:
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
        }

        // 1. Patient Demographics
        const patients = await prisma.user.findMany({
            where: {
                role: 'PATIENT',
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                patientProfile: true,
            },
        });

        // Age distribution
        const ageDistribution: Record<string, number> = {
            '0-18': 0,
            '19-30': 0,
            '31-45': 0,
            '46-60': 0,
            '61+': 0,
        };

        // Gender distribution
        const genderDistribution: Record<string, number> = {
            MALE: 0,
            FEMALE: 0,
            OTHER: 0,
            UNKNOWN: 0,
        };

        // Country distribution
        const countryDistribution: Record<string, number> = {};

        patients.forEach((user) => {
            // Age calculation
            let age: number | null = null;
            if (user.dateOfBirth) {
                const birthDate = new Date(user.dateOfBirth);
                const today = new Date();
                age = today.getFullYear() - birthDate.getFullYear();
                const monthDiff = today.getMonth() - birthDate.getMonth();
                if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                }
            } else if (user.patientProfile?.age) {
                age = user.patientProfile.age;
            }

            if (age !== null) {
                if (age <= 18) ageDistribution['0-18']++;
                else if (age <= 30) ageDistribution['19-30']++;
                else if (age <= 45) ageDistribution['31-45']++;
                else if (age <= 60) ageDistribution['46-60']++;
                else ageDistribution['61+']++;
            }

            // Gender
            const gender = user.gender || user.patientProfile?.gender || 'UNKNOWN';
            if (genderDistribution[gender] !== undefined) {
                genderDistribution[gender]++;
            } else {
                genderDistribution['UNKNOWN']++;
            }

            // Country
            const country = user.country || user.patientProfile?.country || 'Unknown';
            countryDistribution[country] = (countryDistribution[country] || 0) + 1;
        });

        // 2. Patient Journey - Average time from enquiry to treatment
        const cases = await prisma.case.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                payments: {
                    where: {
                        status: 'SUCCESS',
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
                quotes: {
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        const journeyTimes: number[] = [];
        const journeyByStage: {
            enquiryToQuote: number[];
            quoteToPayment: number[];
            paymentToTreatment: number[];
            enquiryToTreatment: number[];
        } = {
            enquiryToQuote: [],
            quoteToPayment: [],
            paymentToTreatment: [],
            enquiryToTreatment: [],
        };

        cases.forEach((caseItem) => {
            const enquiryDate = caseItem.createdAt;

            // Find first quote
            const firstQuote = caseItem.quotes?.[0];
            const firstPayment = caseItem.payments?.[0];

            // Calculate enquiry to quote time
            if (firstQuote) {
                const quoteDate = firstQuote.createdAt;
                const days = Math.floor((quoteDate.getTime() - enquiryDate.getTime()) / (1000 * 60 * 60 * 24));
                if (days >= 0) {
                    journeyByStage.enquiryToQuote.push(days);
                }
            }

            // Calculate quote to payment time
            if (firstQuote && firstPayment) {
                const quoteDate = firstQuote.createdAt;
                const paymentDate = firstPayment.createdAt;
                const days = Math.floor((paymentDate.getTime() - quoteDate.getTime()) / (1000 * 60 * 60 * 24));
                if (days >= 0) {
                    journeyByStage.quoteToPayment.push(days);
                }
            }

            // Calculate payment to treatment time (if case is closed or in progress)
            if (firstPayment && (caseItem.status === 'IN_PROGRESS' || caseItem.status === 'CLOSED')) {
                // Use case updatedAt as proxy for treatment start
                const treatmentDate = caseItem.updatedAt;
                const paymentDate = firstPayment.createdAt;
                const days = Math.floor((treatmentDate.getTime() - paymentDate.getTime()) / (1000 * 60 * 60 * 24));
                if (days >= 0) {
                    journeyByStage.paymentToTreatment.push(days);
                }
            }

            // Calculate total enquiry to treatment time
            if (firstPayment && (caseItem.status === 'IN_PROGRESS' || caseItem.status === 'CLOSED')) {
                const treatmentDate = caseItem.updatedAt;
                const days = Math.floor((treatmentDate.getTime() - enquiryDate.getTime()) / (1000 * 60 * 60 * 24));
                if (days >= 0) {
                    journeyByStage.enquiryToTreatment.push(days);
                    journeyTimes.push(days);
                }
            }
        });

        const calculateAverage = (arr: number[]) =>
            arr.length > 0 ? arr.reduce((sum, val) => sum + val, 0) / arr.length : 0;

        // 3. Repeat Patients - Returning patient statistics
        const allPatients = await prisma.user.findMany({
            where: {
                role: 'PATIENT',
            },
            include: {
                createdCases: {
                    select: {
                        id: true,
                        createdAt: true,
                        status: true,
                    },
                },
            },
        });

        const repeatPatients = allPatients.filter((p) => p.createdCases.length > 1);
        const newPatients = allPatients.filter((p) => p.createdCases.length === 1);
        const singleCasePatients = allPatients.filter((p) => p.createdCases.length === 1);
        const multiCasePatients = allPatients.filter((p) => p.createdCases.length > 1);

        const repeatPatientStats = {
            totalPatients: allPatients.length,
            newPatients: newPatients.length,
            repeatPatients: repeatPatients.length,
            repeatRate: allPatients.length > 0 ? (repeatPatients.length / allPatients.length) * 100 : 0,
            averageCasesPerPatient:
                allPatients.length > 0
                    ? allPatients.reduce((sum, p) => sum + p.createdCases.length, 0) / allPatients.length
                    : 0,
            maxCasesPerPatient: Math.max(...allPatients.map((p) => p.createdCases.length), 0),
        };

        // 4. Patient Lifetime Value - Revenue per patient over time
        const patientsWithRevenue = await prisma.user.findMany({
            where: {
                role: 'PATIENT',
            },
            include: {
                createdCases: {
                    include: {
                        payments: {
                            where: {
                                status: 'SUCCESS',
                            },
                        },
                    },
                },
            },
        });

        const patientLTV: {
            patientId: string;
            patientName: string;
            patientEmail: string;
            totalRevenue: number;
            caseCount: number;
            averageCaseValue: number;
            firstCaseDate: Date | null;
            lastCaseDate: Date | null;
        }[] = [];

        patientsWithRevenue.forEach((patient) => {
            const totalRevenue = patient.createdCases.reduce(
                (sum, caseItem) => sum + caseItem.payments.reduce((pSum, p) => pSum + p.amount, 0),
                0
            );

            if (totalRevenue > 0 || patient.createdCases.length > 0) {
                const caseDates = patient.createdCases.map((c) => c.createdAt).sort((a, b) => a.getTime() - b.getTime());
                patientLTV.push({
                    patientId: patient.id,
                    patientName: patient.name || 'Unknown',
                    patientEmail: patient.email || 'Unknown',
                    totalRevenue,
                    caseCount: patient.createdCases.length,
                    averageCaseValue: patient.createdCases.length > 0 ? totalRevenue / patient.createdCases.length : 0,
                    firstCaseDate: caseDates[0] || null,
                    lastCaseDate: caseDates[caseDates.length - 1] || null,
                });
            }
        });

        patientLTV.sort((a, b) => b.totalRevenue - a.totalRevenue);

        const ltvStats = {
            averageLTV: patientLTV.length > 0 ? patientLTV.reduce((sum, p) => sum + p.totalRevenue, 0) / patientLTV.length : 0,
            medianLTV: patientLTV.length > 0
                ? patientLTV.sort((a, b) => a.totalRevenue - b.totalRevenue)[Math.floor(patientLTV.length / 2)]?.totalRevenue || 0
                : 0,
            topPatients: patientLTV.slice(0, 10),
        };

        // 5. Referral Tracking - Patients referred by other patients
        const referrals = await prisma.referral.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                referrer: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                referredUser: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        createdCases: {
                            include: {
                                payments: {
                                    where: {
                                        status: 'SUCCESS',
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        const referralStats = {
            totalReferrals: referrals.length,
            successfulReferrals: referrals.filter((r) => (r.referredUser?.createdCases.length ?? 0) > 0).length,
            referralConversionRate:
                referrals.length > 0
                    ? (referrals.filter((r) => (r.referredUser?.createdCases.length ?? 0) > 0).length / referrals.length) * 100
                    : 0,
            totalRevenueFromReferrals: referrals.reduce((sum, r) => {
                return (
                    sum +
                    (r.referredUser?.createdCases || []).reduce(
                        (caseSum: number, caseItem: any) => caseSum + caseItem.payments.reduce((pSum: number, p: any) => pSum + p.amount, 0),
                        0
                    )
                );
            }, 0),
            topReferrers: (() => {
                const referrerMap = new Map<string, { name: string; email: string; count: number; revenue: number }>();
                referrals.forEach((r) => {
                    const referrerId = r.referrerId;
                    if (!referrerMap.has(referrerId)) {
                        referrerMap.set(referrerId, {
                            name: r.referrer.name || 'Unknown',
                            email: r.referrer.email || 'Unknown',
                            count: 0,
                            revenue: 0,
                        });
                    }
                    const stats = referrerMap.get(referrerId)!;
                    stats.count++;
                    stats.revenue += (r.referredUser?.createdCases || []).reduce(
                        (caseSum: number, caseItem: any) => caseSum + caseItem.payments.reduce((pSum: number, p: any) => pSum + p.amount, 0),
                        0
                    );
                });
                return Array.from(referrerMap.values())
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 10);
            })(),
            recentReferrals: referrals
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                .slice(0, 10)
                .map((r) => ({
                    id: r.id,
                    referrerName: r.referrer.name || 'Unknown',
                    referredName: r.referredUser?.name || 'Unknown',
                    referredEmail: r.referredUser?.email || 'Unknown',
                    createdAt: r.createdAt,
                    hasConverted: (r.referredUser?.createdCases.length ?? 0) > 0,
                    revenue: (r.referredUser?.createdCases || []).reduce(
                        (caseSum: number, caseItem: any) => caseSum + caseItem.payments.reduce((pSum: number, p: any) => pSum + p.amount, 0),
                        0
                    ),
                })),
        };

        return NextResponse.json({
            timeRange,
            period: {
                start: startDate.toISOString(),
                end: endDate.toISOString(),
            },
            demographics: {
                totalPatients: patients.length,
                ageDistribution: Object.entries(ageDistribution).map(([age, count]) => ({
                    age,
                    count,
                    percentage: patients.length > 0 ? (count / patients.length) * 100 : 0,
                })),
                genderDistribution: Object.entries(genderDistribution).map(([gender, count]) => ({
                    gender,
                    count,
                    percentage: patients.length > 0 ? (count / patients.length) * 100 : 0,
                })),
                countryDistribution: Object.entries(countryDistribution)
                    .map(([country, count]) => ({
                        country,
                        count,
                        percentage: patients.length > 0 ? (count / patients.length) * 100 : 0,
                    }))
                    .sort((a, b) => b.count - a.count),
            },
            patientJourney: {
                averageEnquiryToTreatment: calculateAverage(journeyByStage.enquiryToTreatment),
                averageEnquiryToQuote: calculateAverage(journeyByStage.enquiryToQuote),
                averageQuoteToPayment: calculateAverage(journeyByStage.quoteToPayment),
                averagePaymentToTreatment: calculateAverage(journeyByStage.paymentToTreatment),
                journeyStages: {
                    enquiryToQuote: {
                        average: calculateAverage(journeyByStage.enquiryToQuote),
                        count: journeyByStage.enquiryToQuote.length,
                    },
                    quoteToPayment: {
                        average: calculateAverage(journeyByStage.quoteToPayment),
                        count: journeyByStage.quoteToPayment.length,
                    },
                    paymentToTreatment: {
                        average: calculateAverage(journeyByStage.paymentToTreatment),
                        count: journeyByStage.paymentToTreatment.length,
                    },
                    enquiryToTreatment: {
                        average: calculateAverage(journeyByStage.enquiryToTreatment),
                        count: journeyByStage.enquiryToTreatment.length,
                    },
                },
            },
            repeatPatients: {
                ...repeatPatientStats,
                distribution: {
                    singleCase: singleCasePatients.length,
                    multiCase: multiCasePatients.length,
                },
            },
            lifetimeValue: {
                ...ltvStats,
                distribution: (() => {
                    const buckets = {
                        '0-1000': 0,
                        '1001-5000': 0,
                        '5001-10000': 0,
                        '10001-25000': 0,
                        '25000+': 0,
                    };
                    patientLTV.forEach((p) => {
                        if (p.totalRevenue <= 1000) buckets['0-1000']++;
                        else if (p.totalRevenue <= 5000) buckets['1001-5000']++;
                        else if (p.totalRevenue <= 10000) buckets['5001-10000']++;
                        else if (p.totalRevenue <= 25000) buckets['10001-25000']++;
                        else buckets['25000+']++;
                    });
                    return buckets;
                })(),
            },
            referrals: referralStats,
        });
    } catch (error) {
        console.error('Error fetching patient analytics:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

