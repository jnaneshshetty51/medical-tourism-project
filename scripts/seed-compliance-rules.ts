import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * Seed default compliance rules for India
 * Run with: npx tsx scripts/seed-compliance-rules.ts
 */

const indiaComplianceRule = {
    countryCode: 'IN',
    countryName: 'India',
    isActive: true,
    requiredDocuments: JSON.stringify([
        {
            type: 'PASSPORT',
            description: 'Valid passport with minimum 6 months validity from date of travel',
            mandatory: true,
        },
        {
            type: 'MEDICAL_VISA',
            description: 'Medical visa (M-Visa) from Indian embassy/consulate',
            mandatory: true,
        },
        {
            type: 'MEDICAL_REPORTS',
            description: 'Complete medical reports and diagnosis from home country doctor',
            mandatory: true,
        },
        {
            type: 'TREATMENT_PLAN',
            description: 'Proposed treatment plan from Indian hospital',
            mandatory: true,
        },
        {
            type: 'FINANCIAL_PROOF',
            description: 'Bank statements or financial proof for treatment costs',
            mandatory: true,
        },
        {
            type: 'TRAVEL_INSURANCE',
            description: 'Travel insurance covering medical emergencies',
            mandatory: false,
        },
        {
            type: 'ACCOMMODATION_PROOF',
            description: 'Hotel booking or accommodation confirmation',
            mandatory: false,
        },
    ]),
    consentForms: JSON.stringify([
        {
            name: 'Medical Treatment Consent',
            templateId: null,
            mandatory: true,
            language: 'en',
        },
        {
            name: 'Anesthesia Consent',
            templateId: null,
            mandatory: true,
            treatmentSpecific: ['cardiac', 'orthopedic', 'cosmetic', 'transplant'],
        },
        {
            name: 'Surgery Consent',
            templateId: null,
            mandatory: true,
            treatmentSpecific: ['cardiac', 'orthopedic', 'cosmetic', 'transplant', 'cancer'],
        },
        {
            name: 'Blood Transfusion Consent',
            templateId: null,
            mandatory: false,
            treatmentSpecific: ['cardiac', 'transplant', 'cancer'],
        },
    ]),
    legalDisclaimers: JSON.stringify([
        {
            title: 'Medical Tourism Disclaimer',
            content: 'I understand that medical tourism involves traveling to a foreign country for medical treatment. I acknowledge that medical procedures carry inherent risks, and I have been informed about the potential complications. I understand that the hospital and medical team will provide treatment according to Indian medical standards and regulations.',
            mustAcknowledge: true,
        },
        {
            title: 'Regulatory Compliance',
            content: 'All medical procedures will be performed by licensed medical professionals registered with the National Medical Commission (NMC) of India. The hospital is accredited and follows Indian healthcare regulations.',
            mustAcknowledge: true,
        },
        {
            title: 'Follow-up Care',
            content: 'I understand that post-treatment follow-up care may be required, and I am responsible for coordinating with my home country doctor for continued care. I acknowledge that AstraVeda and the treating hospital will provide discharge summaries and medical records for my home country doctor.',
            mustAcknowledge: true,
        },
    ]),
    treatmentRules: JSON.stringify({
        cardiac: {
            additionalDocs: ['ECG', 'ECHO_REPORT', 'ANGIOGRAM'],
            specialConsents: ['Anesthesia Consent', 'Surgery Consent'],
        },
        transplant: {
            additionalDocs: ['DONOR_COMPATIBILITY_REPORT', 'TISSUE_TYPING'],
            specialConsents: ['Anesthesia Consent', 'Surgery Consent', 'Blood Transfusion Consent'],
        },
        cosmetic: {
            additionalDocs: ['PHOTOGRAPHS', 'PSYCHOLOGICAL_EVALUATION'],
            specialConsents: ['Anesthesia Consent', 'Surgery Consent'],
        },
    }),
    hospitalRequirements: JSON.stringify([
        'Hospital must be registered with National Medical Commission (NMC)',
        'Hospital must have valid accreditation (NABH, JCI, or equivalent)',
        'Hospital must have proper infrastructure for the treatment type',
        'Hospital must provide detailed cost breakdown before treatment',
    ]),
    doctorRequirements: JSON.stringify([
        'Doctor must be registered with National Medical Commission (NMC)',
        'Doctor must have valid medical license',
        'Doctor must have appropriate specialization and experience',
        'Doctor must provide credentials and qualifications',
    ]),
    regulatoryBody: 'National Medical Commission (NMC)',
    regulatoryWebsite: 'https://www.nmc.org.in',
    licenseRequirements: JSON.stringify([
        'All doctors must be registered with NMC',
        'Hospitals must have valid registration certificate',
        'Foreign patients must have valid medical visa',
    ]),
    notes: 'Compliance rules for medical tourism in India. Updated as per NMC regulations and Indian healthcare laws.',
    lastUpdated: new Date(),
};

async function main() {
    console.log('Seeding compliance rules...');

    try {
        // Check if India rule already exists
        const existing = await prisma.countryComplianceRule.findUnique({
            where: { countryCode: 'IN' },
        });

        if (existing) {
            console.log('India compliance rule already exists. Updating...');
            await prisma.countryComplianceRule.update({
                where: { countryCode: 'IN' },
                data: indiaComplianceRule,
            });
            console.log('✅ India compliance rule updated successfully');
        } else {
            await prisma.countryComplianceRule.create({
                data: indiaComplianceRule,
            });
            console.log('✅ India compliance rule created successfully');
        }

        console.log('✅ Compliance rules seeding completed');
    } catch (error) {
        console.error('❌ Error seeding compliance rules:', error);
        throw error;
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

