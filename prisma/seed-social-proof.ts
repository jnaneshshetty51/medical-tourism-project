import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedSocialProof() {
    console.log('Seeding social proof data...');

    // Create global trust badges
    const globalBadges = [
        {
            name: 'JCI Accredited',
            type: 'CERTIFICATION',
            description: 'Joint Commission International accreditation ensures world-class healthcare standards',
            icon: '🏥',
            color: '#667eea',
            resourceType: 'GLOBAL',
            isVerified: true,
            verifiedBy: 'Joint Commission International',
            isActive: true,
            displayOrder: 1
        },
        {
            name: 'ISO 9001:2015',
            type: 'CERTIFICATION',
            description: 'International quality management system certification',
            icon: '✓',
            color: '#10b981',
            resourceType: 'GLOBAL',
            isVerified: true,
            verifiedBy: 'ISO',
            isActive: true,
            displayOrder: 2
        },
        {
            name: 'NABH Certified',
            type: 'CERTIFICATION',
            description: 'National Accreditation Board for Hospitals & Healthcare Providers',
            icon: '🏆',
            color: '#f59e0b',
            resourceType: 'GLOBAL',
            isVerified: true,
            verifiedBy: 'NABH India',
            isActive: true,
            displayOrder: 3
        },
        {
            name: 'Verified Hospital Partner',
            type: 'VERIFICATION',
            description: 'Thoroughly vetted and verified healthcare provider',
            icon: '✓',
            color: '#3b82f6',
            resourceType: 'GLOBAL',
            isVerified: true,
            verifiedBy: 'AstraVeda Global Care',
            isActive: true,
            displayOrder: 4
        },
        {
            name: '10,000+ Patients Served',
            type: 'AWARD',
            description: 'Successfully treated over 10,000 international patients',
            icon: '👥',
            color: '#8b5cf6',
            resourceType: 'GLOBAL',
            isVerified: true,
            isActive: true,
            displayOrder: 5
        },
        {
            name: '95% Success Rate',
            type: 'AWARD',
            description: 'Industry-leading treatment success rate',
            icon: '⭐',
            color: '#ef4444',
            resourceType: 'GLOBAL',
            isVerified: true,
            isActive: true,
            displayOrder: 6
        }
    ];

    for (const badge of globalBadges) {
        await prisma.trustBadge.create({
            data: badge
        });
    }

    console.log(`✓ Created ${globalBadges.length} trust badges`);

    // Create some sample activity events
    const activities = [
        {
            eventType: 'BOOKING',
            resourceType: 'TREATMENT',
            resourceId: 'cardiac-surgery',
            resourceName: 'Cardiac Surgery',
            displayName: 'John from USA',
            userCountry: 'USA',
            description: 'just requested a quote for Cardiac Surgery',
            isPublic: true,
            priority: 1,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
        },
        {
            eventType: 'CONSULTATION_BOOKED',
            resourceType: 'HOSPITAL',
            resourceId: 'manipal-hospital',
            resourceName: 'Manipal Hospital',
            displayName: 'Sarah from UK',
            userCountry: 'UK',
            description: 'just booked a consultation',
            isPublic: true,
            priority: 2,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        },
        {
            eventType: 'QUOTE_REQUEST',
            resourceType: 'TREATMENT',
            resourceId: 'orthopedic',
            resourceName: 'Orthopedic Surgery',
            displayName: 'Ahmed from UAE',
            userCountry: 'UAE',
            description: 'received a treatment quote 10 min ago',
            isPublic: true,
            priority: 0,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        },
        {
            eventType: 'BOOKING',
            resourceType: 'TREATMENT',
            resourceId: 'dental',
            resourceName: 'Dental Treatment',
            displayName: 'Maria from Kenya',
            userCountry: 'Kenya',
            description: 'just confirmed their treatment booking',
            isPublic: true,
            priority: 1,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        },
        {
            eventType: 'ENQUIRY',
            resourceType: 'HOSPITAL',
            resourceId: 'fortis-hospital',
            resourceName: 'Fortis Hospital',
            displayName: 'David from Canada',
            userCountry: 'Canada',
            description: 'contacted us about treatment options',
            isPublic: true,
            priority: 0,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        }
    ];

    for (const activity of activities) {
        await prisma.activityEvent.create({
            data: activity
        });
    }

    console.log(`✓ Created ${activities.length} activity events`);

    // Create some initial metrics
    const metrics = [
        {
            metricType: 'TOTAL_BOOKINGS_24H',
            resourceType: 'GLOBAL',
            value: 156,
            displayValue: '156 bookings',
            cacheDuration: 300
        },
        {
            metricType: 'SUCCESS_RATE',
            resourceType: 'GLOBAL',
            value: 95,
            displayValue: '95%',
            cacheDuration: 3600
        },
        {
            metricType: 'TOTAL_PATIENTS',
            resourceType: 'GLOBAL',
            value: 10000,
            displayValue: '10,000+ patients',
            cacheDuration: 86400
        }
    ];

    for (const metric of metrics) {
        await prisma.socialProofMetric.create({
            data: metric
        });
    }

    console.log(`✓ Created ${metrics.length} social proof metrics`);

    console.log('✓ Social proof data seeded successfully!');
}

seedSocialProof()
    .catch((e) => {
        console.error('Error seeding social proof data:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

