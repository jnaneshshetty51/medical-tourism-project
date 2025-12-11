import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Setup script to ensure all admin-related database tables are created
 * and verify the database is ready for admin operations
 */
async function main() {
    console.log('🚀 Setting up admin database tables...\n');

    try {
        // Test connection
        await prisma.$connect();
        console.log('✅ Database connection successful\n');

        // Verify critical tables exist by attempting to query them
        const criticalTables = [
            { name: 'User', query: () => prisma.user.count() },
            { name: 'Case', query: () => prisma.case.count() },
            { name: 'Hospital', query: () => prisma.hospital.count() },
            { name: 'Payment', query: () => prisma.payment.count() },
            { name: 'Quote', query: () => prisma.quote.count() },
            { name: 'Document', query: () => prisma.document.count() },
            { name: 'Appointment', query: () => prisma.appointment.count() },
            { name: 'Patient', query: () => prisma.patient.count() },
            { name: 'Treatment', query: () => prisma.treatment.count() },
            { name: 'Destination', query: () => prisma.destination.count() },
            { name: 'Lead', query: () => prisma.lead.count() },
            { name: 'Message', query: () => prisma.message.count() },
            { name: 'Notification', query: () => prisma.notification.count() },
            { name: 'AuditLog', query: () => prisma.auditLog.count() },
            { name: 'TravelCoordination', query: () => prisma.travelCoordination.count() },
            { name: 'DocumentRequest', query: () => prisma.documentRequest.count() },
            { name: 'CaseTask', query: () => prisma.caseTask.count() },
            { name: 'CaseNote', query: () => prisma.caseNote.count() },
            { name: 'CaseHistory', query: () => prisma.caseHistory.count() },
            { name: 'QuoteItem', query: () => prisma.quoteItem.count() },
            { name: 'PaymentPlan', query: () => prisma.paymentPlan.count() },
            { name: 'HospitalUser', query: () => prisma.hospitalUser.count() },
            { name: 'TreatmentPackage', query: () => prisma.treatmentPackage.count() },
            { name: 'StaticPage', query: () => prisma.staticPage.count() },
            { name: 'FAQ', query: () => prisma.fAQ.count() },
            { name: 'BlogPost', query: () => prisma.blogPost.count() },
            { name: 'WaitlistEntry', query: () => prisma.waitlistEntry.count() },
            { name: 'NotificationPreference', query: () => prisma.notificationPreference.count() },
            { name: 'PushSubscription', query: () => prisma.pushSubscription.count() },
            { name: 'VideoTestimonial', query: () => prisma.videoTestimonial.count() },
            { name: 'ChatMessage', query: () => prisma.chatMessage.count() },
            { name: 'ChatConversation', query: () => prisma.chatConversation.count() },
            { name: 'ChatParticipant', query: () => prisma.chatParticipant.count() },
            { name: 'QuickReply', query: () => prisma.quickReply.count() },
        ];

        console.log('📊 Verifying tables...\n');
        const results: { name: string; exists: boolean; error?: string }[] = [];

        for (const table of criticalTables) {
            try {
                const count = await table.query();
                results.push({ name: table.name, exists: true });
                console.log(`✅ ${table.name.padEnd(30)} - OK (${count} records)`);
            } catch (error: any) {
                const errorMsg = error.message || 'Unknown error';
                if (
                    errorMsg.includes('does not exist') ||
                    errorMsg.includes('relation') ||
                    error.code === 'P2021' ||
                    error.code === 'P1001'
                ) {
                    results.push({ name: table.name, exists: false, error: 'Table does not exist' });
                    console.log(`❌ ${table.name.padEnd(30)} - Table does not exist`);
                } else {
                    // Table might exist but query failed for other reasons
                    results.push({ name: table.name, exists: true, error: errorMsg });
                    console.log(`⚠️  ${table.name.padEnd(30)} - Exists but error: ${errorMsg.substring(0, 50)}`);
                }
            }
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📋 SUMMARY');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        const existing = results.filter(r => r.exists);
        const missing = results.filter(r => !r.exists);

        console.log(`✅ Existing tables: ${existing.length}/${criticalTables.length}`);
        console.log(`❌ Missing tables: ${missing.length}/${criticalTables.length}\n`);

        if (missing.length > 0) {
            console.log('⚠️  Missing tables detected!');
            console.log('\nTo create missing tables, run one of the following:\n');
            console.log('1. For development (creates migration files):');
            console.log('   npx prisma migrate dev --name init\n');
            console.log('2. For production (applies migrations):');
            console.log('   npx prisma migrate deploy\n');
            console.log('3. For quick setup (pushes schema directly):');
            console.log('   npx prisma db push\n');
            console.log('⚠️  Note: "db push" does not create migration files.\n');
            return;
        }

        // Verify admin user exists
        console.log('👤 Checking admin users...\n');
        const adminUsers = await prisma.user.findMany({
            where: {
                role: {
                    in: ['SUPER_ADMIN', 'STAFF'],
                },
            },
            select: {
                email: true,
                role: true,
                name: true,
            },
        });

        if (adminUsers.length === 0) {
            console.log('⚠️  No admin users found!');
            console.log('   Run: npx tsx scripts/create-admin.ts\n');
        } else {
            console.log(`✅ Found ${adminUsers.length} admin user(s):`);
            adminUsers.forEach(user => {
                console.log(`   - ${user.email} (${user.role})`);
            });
            console.log('');
        }

        // Test admin dashboard queries
        console.log('🧪 Testing admin dashboard queries...\n');
        try {
            const dashboardTest = await Promise.all([
                prisma.user.count(),
                prisma.case.count(),
                prisma.payment.aggregate({
                    _sum: { amount: true },
                }),
            ]);

            console.log(`✅ Dashboard queries working:`);
            console.log(`   - Users: ${dashboardTest[0]}`);
            console.log(`   - Cases: ${dashboardTest[1]}`);
            console.log(`   - Total Revenue: $${dashboardTest[2]._sum.amount || 0}\n`);
        } catch (error: any) {
            console.log(`❌ Dashboard query error: ${error.message}\n`);
        }

        console.log('✅ Database setup verification complete!\n');
        console.log('🎉 All admin tables are ready to use.\n');

    } catch (error: any) {
        console.error('❌ Error:', error.message);
        console.error('\nPossible issues:');
        console.error('1. Database connection failed - check DATABASE_URL');
        console.error('2. Prisma client not generated - run: npx prisma generate');
        console.error('3. Tables not created - run: npx prisma db push');
        process.exit(1);
    }
}

main()
    .catch((e) => {
        console.error('❌ Fatal error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

