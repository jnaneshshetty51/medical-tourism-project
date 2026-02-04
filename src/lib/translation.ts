import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * MOCK TRANSLATION DICTIONARY
 * In a real-world scenario, this would call OpenAI, Gemini, or a clinical translation API.
 */
const MOCK_TRANSLATIONS: Record<string, Record<string, string>> = {
    'ar': {
        'Treatment Timeline': 'الجدول الزمني للعلاج',
        'Admission Guide': 'دليل الدخول',
        'Post-Treatment Care': 'رعاية ما بعد العلاج',
        'Medication Plan': 'خطة الدواء',
        'Case Review & Planning': 'مراجعة الحالة والتخطيط',
        'Pre-treatment Teleconsultation': 'الاستشارة عن بعد قبل العلاج',
    },
    'fr': {
        'Treatment Timeline': 'Chronologie du traitement',
        'Admission Guide': "Guide d'admission",
        'Post-Treatment Care': 'Soins post-traitement',
        'Medication Plan': 'Plan de médication',
        'Case Review & Planning': 'Examen du cas et planification',
        'Pre-treatment Teleconsultation': 'Téléconsultation pré-traitement',
    },
    'hi': {
        'Treatment Timeline': 'उपचार की समयरेखा',
        'Admission Guide': 'प्रवेश गाइड',
        'Post-Treatment Care': 'उपचार के बाद की देखभाल',
        'Medication Plan': 'दवा योजना',
        'Case Review & Planning': 'केस समीक्षा और योजना',
        'Pre-treatment Teleconsultation': 'उपचारपूर्व टेलीकंसल्टेशन',
    }
};

export async function getOrGenerateTranslation(caseId: string, language: string) {
    if (language === 'en') return null;

    // 1. Check if translation already exists in DB
    const existing = await prisma.caseTranslation.findUnique({
        where: {
            caseId_language: { caseId, language }
        }
    });

    if (existing) {
        return JSON.parse(existing.content);
    }

    // 2. Fetch the original English case data
    const caseData = await prisma.case.findUnique({
        where: { id: caseId },
        select: {
            treatmentTimeline: true,
            preTreatmentChecklist: true,
            admissionGuide: true,
            postTreatmentCare: true,
            followUpSchedule: true,
            medicationPlan: true,
            recoveryProgress: true,
            dischargeSummary: true,
            testResults: true,
        }
    });

    if (!caseData) return null;

    // 3. Perform "AI" Translation (Mock)
    const translatedContent = {
        treatmentTimeline: translateJSON(caseData.treatmentTimeline, language),
        preTreatmentChecklist: translateJSON(caseData.preTreatmentChecklist, language),
        admissionGuide: translateJSON(caseData.admissionGuide, language),
        postTreatmentCare: translateJSON(caseData.postTreatmentCare, language),
        followUpSchedule: translateJSON(caseData.followUpSchedule, language),
        medicationPlan: translateJSON(caseData.medicationPlan, language),
        recoveryProgress: translateJSON(caseData.recoveryProgress, language),
        dischargeSummary: translateJSON(caseData.dischargeSummary, language),
        testResults: translateJSON(caseData.testResults, language),
        isAiGenerated: true,
        disclaimer: "This summary is AI-generated for your convenience. Please refer to the English original for clinical precision."
    };

    // 4. Cache in DB
    await prisma.caseTranslation.create({
        data: {
            caseId,
            language,
            content: JSON.stringify(translatedContent)
        }
    });

    return translatedContent;
}

function translateJSON(jsonStr: string | null, lang: string): any {
    if (!jsonStr) return null;
    try {
        const data = JSON.parse(jsonStr);
        return deepTranslate(data, lang);
    } catch {
        return jsonStr;
    }
}

function deepTranslate(obj: any, lang: string): any {
    if (typeof obj === 'string') {
        const mock = MOCK_TRANSLATIONS[lang]?.[obj];
        if (mock) return mock;
        // Mocking AI translation by adding a language-specific prefix
        return `[${lang.toUpperCase()}] ${obj}`;
    }

    if (Array.isArray(obj)) {
        return obj.map(item => deepTranslate(item, lang));
    }

    if (typeof obj === 'object' && obj !== null) {
        const result: any = {};
        for (const [key, value] of Object.entries(obj)) {
            // Don't translate IDs or internal flags
            if (key === 'id' || key === 'status' || key === 'completed') {
                result[key] = value;
            } else {
                result[key] = deepTranslate(value, lang);
            }
        }
        return result;
    }

    return obj;
}
