import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🔍 Verifying database tables and models...\n');

    const models = [
        'User',
        'Account',
        'Session',
        'VerificationToken',
        'Case',
        'Patient',
        'Hospital',
        'Treatment',
        'Quote',
        'Payment',
        'Document',
        'Appointment',
        'Message',
        'Notification',
        'AuditLog',
        'Destination',
        'Testimonial',
        'Referral',
        'CaseTask',
        'CaseNote',
        'CaseHistory',
        'CaseHospitalAssignment',
        'QuoteItem',
        'PaymentPlan',
        'DocumentRequest',
        'TravelCoordination',
        'HospitalUser',
        'TreatmentPackage',
        'StaticPage',
        'FAQ',
        'BlogPost',
        'Lead',
        'WaitlistEntry',
        'NotificationPreference',
        'PushSubscription',
        'VideoTestimonial',
        'ChatMessage',
        'ChatConversation',
        'ChatParticipant',
        'QuickReply',
    ];

    const results: { model: string; exists: boolean; error?: string }[] = [];

    for (const model of models) {
        try {
            // Try to access the model through Prisma client
            const modelClient = (prisma as any)[model.toLowerCase()];
            if (modelClient) {
                // Try a simple count query
                await modelClient.count();
                results.push({ model, exists: true });
                console.log(`✅ ${model} - OK`);
            } else {
                results.push({ model, exists: false, error: 'Model not found in Prisma client' });
                console.log(`❌ ${model} - Not found in Prisma client`);
            }
        } catch (error: any) {
            // Check if it's a table doesn't exist error
            if (error.message?.includes('does not exist') || error.message?.includes('relation') || error.code === 'P2021') {
                results.push({ model, exists: false, error: 'Table does not exist in database' });
                console.log(`❌ ${model} - Table does not exist`);
            } else {
                // Other errors might mean table exists but query failed
                results.push({ model, exists: true, error: error.message });
                console.log(`⚠️  ${model} - Exists but query failed: ${error.message}`);
            }
        }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 SUMMARY');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const existing = results.filter(r => r.exists);
    const missing = results.filter(r => !r.exists);

    console.log(`✅ Existing tables: ${existing.length}/${models.length}`);
    console.log(`❌ Missing tables: ${missing.length}/${models.length}\n`);

    if (missing.length > 0) {
        console.log('Missing tables:');
        missing.forEach(r => {
            console.log(`  - ${r.model}${r.error ? ` (${r.error})` : ''}`);
        });
        console.log('\n⚠️  Run migrations to create missing tables:');
        console.log('   npx prisma migrate dev');
        console.log('   OR');
        console.log('   npx prisma db push');
    } else {
        console.log('✅ All tables exist!');
    }

    // Test critical admin tables
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 Testing Critical Admin Tables');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const criticalTests = [
        { name: 'Users', test: async () => await prisma.user.count() },
        { name: 'Cases', test: async () => await prisma.case.count() },
        { name: 'Hospitals', test: async () => await prisma.hospital.count() },
        { name: 'Payments', test: async () => await prisma.payment.count() },
        { name: 'Quotes', test: async () => await prisma.quote.count() },
        { name: 'Documents', test: async () => await prisma.document.count() },
        { name: 'Appointments', test: async () => await prisma.appointment.count() },
    ];

    for (const { name, test } of criticalTests) {
        try {
            const count = await test();
            console.log(`✅ ${name}: ${count} records`);
        } catch (error: any) {
            console.log(`❌ ${name}: ${error.message}`);
        }
    }
}

main()
    .catch((e) => {
        console.error('❌ Error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

