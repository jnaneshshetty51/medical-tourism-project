import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';
import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns';

const SPECIALTY_META: Record<string, { icon: string; color: string; description: string; facilities: string[] }> = {
    cardiology: {
        icon: 'heart',
        color: '#E91E63',
        description: 'World-class cardiac care with state-of-the-art technology for heart disease diagnosis and treatment, including bypass surgery, angioplasty, and heart transplants.',
        facilities: ['24/7 Cardiac ICU', 'Advanced Cath Lab', 'Cardiac Rehabilitation Center', 'Non-invasive Cardiac Lab'],
    },
    orthopedics: {
        icon: 'accessibility',
        color: '#2196F3',
        description: 'Comprehensive orthopedic care specializing in joint replacements, sports injuries, spine surgery, and trauma care with minimally invasive techniques.',
        facilities: ['Joint Replacement Suite', 'Arthroscopy Unit', 'Physical Therapy Center', 'Sports Rehabilitation'],
    },
    neurology: {
        icon: 'hardware-chip',
        color: '#9C27B0',
        description: 'Expert neurological care for brain and spine disorders including stroke management, epilepsy treatment, and neurosurgery.',
        facilities: ['Neuro ICU', 'Advanced MRI Suite', 'Gamma Knife Center', 'Neurology Lab'],
    },
    oncology: {
        icon: 'pulse',
        color: '#FF9800',
        description: 'Comprehensive cancer care with advanced chemotherapy, radiation therapy, and surgical oncology services.',
        facilities: ['Oncology Day Care', 'Radiation Therapy Unit', 'BMT Unit', 'Palliative Care'],
    },
    'general-surgery': {
        icon: 'medkit',
        color: '#4CAF50',
        description: 'Advanced surgical procedures including laparoscopic, robotic, and open surgical techniques.',
        facilities: ['Modular OT Complex', 'Laparoscopy Suite', 'Robotic Surgery Unit', 'Day Care Surgery'],
    },
    dermatology: {
        icon: 'body',
        color: '#00BCD4',
        description: 'Expert skin care covering medical dermatology, cosmetic procedures, and laser treatments.',
        facilities: ['Laser Treatment Room', 'Dermatology Clinic', 'Phototherapy Unit', 'Cosmetic Suite'],
    },
    ophthalmology: {
        icon: 'eye',
        color: '#3F51B5',
        description: 'Complete eye care services including cataract surgery, LASIK, and retinal treatments.',
        facilities: ['Cataract Suite', 'LASIK Unit', 'Retinal Clinic', 'Low Vision Clinic'],
    },
    gastroenterology: {
        icon: 'nutrition',
        color: '#795548',
        description: 'Specialised care for digestive disorders with advanced endoscopic and surgical capabilities.',
        facilities: ['Endoscopy Suite', 'Manometry Lab', 'IBD Clinic', 'Hepatology Unit'],
    },
};

function slugify(name: string) {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

function getMeta(slug: string, specialty: string) {
    return SPECIALTY_META[slug] ?? {
        icon: 'medical',
        color: '#607D8B',
        description: `Specialised medical care for ${specialty}.`,
        facilities: [],
    };
}

/**
 * GET /api/hospital/departments/[id]
 * Returns full department detail including doctors, recent cases, monthly trends.
 * [id] is the slugified specialty name (e.g. "cardiology").
 */
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        // Resolve specialty name from hospital's specialties list
        const hospital = await prisma.hospital.findUnique({
            where: { id: hospitalId },
            select: { specialties: true },
        });

        const specialties: string[] = (() => {
            if (!hospital?.specialties) return [];
            try {
                const parsed = JSON.parse(hospital.specialties);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return typeof hospital.specialties === 'string'
                    ? hospital.specialties.split(',').map((s) => s.trim()).filter(Boolean)
                    : [];
            }
        })();

        // Find the matching specialty by slug
        const specialty = specialties.find((s) => slugify(s) === params.id) ?? params.id;
        const meta = getMeta(params.id, specialty);

        // Hospital case IDs
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: { hospitalId },
            select: { caseId: true },
        });
        const hospitalCaseIds = assignments.map((a) => a.caseId);

        const now = new Date();

        const [cases, doctors, revenueData, satisfactionData] = await Promise.all([
            // Cases for this specialty
            prisma.case.findMany({
                where: {
                    id: { in: hospitalCaseIds },
                    treatmentType: { contains: specialty, mode: 'insensitive' },
                },
                select: {
                    id: true,
                    status: true,
                    treatmentType: true,
                    createdAt: true,
                    patient: { select: { name: true, country: true } },
                    assignments: {
                        where: { role: 'PRIMARY' },
                        take: 1,
                        select: { doctor: { select: { name: true } } },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            // Doctors in this specialty
            prisma.doctor.findMany({
                where: {
                    hospitalId,
                    specialization: { contains: specialty, mode: 'insensitive' },
                    isActive: true,
                },
                select: {
                    id: true,
                    name: true,
                    specialization: true,
                    subSpecialty: true,
                    photoUrl: true,
                    avgSatisfaction: true,
                    totalCases: true,
                    isAvailable: true,
                },
                take: 10,
            }),
            // Revenue from accepted/completed quotes for this specialty's cases
            prisma.quote.findMany({
                where: {
                    hospitalId,
                    status: { in: ['ACCEPTED', 'PAID'] },
                    case: {
                        treatmentType: { contains: specialty, mode: 'insensitive' },
                    },
                },
                select: { costMin: true, costMax: true },
            }),
            // Patient satisfaction from case reviews
            prisma.caseReview.findMany({
                where: {
                    caseId: { in: hospitalCaseIds },
                    case: {
                        treatmentType: { contains: specialty, mode: 'insensitive' },
                    },
                },
                select: { overallRating: true },
            }),
        ]);

        // Stats
        const totalCases = cases.length;
        const activeCases = cases.filter((c) =>
            ['IN_PROGRESS', 'CONFIRMED', 'ACCEPTED'].includes(c.status)
        ).length;
        const completedCases = cases.filter((c) => c.status === 'COMPLETED').length;
        const pendingCases = cases.filter((c) => c.status === 'PENDING').length;

        const totalRevenue = revenueData.reduce(
            (sum, q) => sum + Math.round((q.costMin + q.costMax) / 2),
            0
        );

        const avgSatisfaction =
            satisfactionData.length > 0
                ? satisfactionData.reduce((s, r) => s + r.overallRating, 0) / satisfactionData.length
                : 4.5;

        const avgSuccessRate =
            doctors.length > 0
                ? doctors.reduce((s, d) => s + d.avgSatisfaction, 0) / doctors.length
                : 95;

        // Monthly trends (last 5 months)
        const monthlyTrends = Array.from({ length: 5 }, (_, i) => {
            const monthDate = subMonths(now, 4 - i);
            const start = startOfMonth(monthDate);
            const end = endOfMonth(monthDate);
            const count = cases.filter(
                (c) => c.createdAt >= start && c.createdAt <= end
            ).length;
            return {
                month: format(monthDate, 'MMM'),
                cases: count,
                revenue: count * Math.round(totalRevenue / Math.max(totalCases, 1)),
            };
        });

        // Recent cases (top 5)
        const recentCases = cases.slice(0, 5).map((c) => ({
            id: c.id,
            patientName: c.patient?.name ?? 'Anonymous',
            patientCountry: c.patient?.country ?? 'Unknown',
            treatmentType: c.treatmentType,
            status: c.status === 'COMPLETED'
                ? 'completed'
                : c.status === 'PENDING'
                ? 'pending'
                : 'active',
            admissionDate: c.createdAt.toISOString().split('T')[0],
            assignedDoctor: c.assignments[0]?.doctor?.name ?? 'Unassigned',
        }));

        // Doctor list
        const doctorList = doctors.map((d) => ({
            id: d.id,
            name: d.name,
            specialization: d.subSpecialty ?? d.specialization,
            avatar: d.photoUrl ?? null,
            rating: d.avgSatisfaction || 4.5,
            patientsThisMonth: d.totalCases,
            isAvailable: d.isAvailable,
        }));

        const headDoctor = doctorList[0]?.name ?? 'TBD';

        return NextResponse.json({
            department: {
                id: params.id,
                name: specialty,
                ...meta,
                headOfDepartment: headDoctor,
                stats: {
                    totalCases,
                    activeCases,
                    completedCases,
                    pendingCases,
                    totalRevenue,
                    averageStay: 5,
                    successRate: Math.min(avgSuccessRate * 20, 100),
                    patientSatisfaction: parseFloat(avgSatisfaction.toFixed(1)),
                },
                doctors: doctorList,
                recentCases,
                monthlyTrends,
                specialties: [specialty],
                facilities: meta.facilities,
            },
        });
    } catch (error: any) {
        console.error('Error fetching department detail:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
