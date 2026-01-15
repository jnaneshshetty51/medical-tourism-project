import { prisma } from '@medical-tourism-project/shared-utilities';

export interface DocumentRequirement {
    type: string;
    description: string;
    mandatory: boolean;
    treatmentSpecific?: string[]; // Treatment types that require this document
}

export interface ConsentFormRequirement {
    name: string;
    templateId?: string;
    mandatory: boolean;
    language?: string;
    treatmentSpecific?: string[];
}

export interface LegalDisclaimer {
    title: string;
    content: string;
    mustAcknowledge: boolean;
    treatmentSpecific?: string[];
}

export interface ComplianceRule {
    countryCode: string;
    countryName: string;
    requiredDocuments: DocumentRequirement[];
    consentForms?: ConsentFormRequirement[];
    legalDisclaimers?: LegalDisclaimer[];
    treatmentRules?: Record<string, any>;
    hospitalRequirements?: any[];
    doctorRequirements?: any[];
    regulatoryBody?: string;
    regulatoryWebsite?: string;
}

/**
 * Get country code from destination city
 * Maps cities to their country codes
 */
export function getCountryCodeFromCity(city: string): string | null {
    if (!city) return null;
    
    const cityToCountry: Record<string, string> = {
        // India
        'bangalore': 'IN',
        'delhi': 'IN',
        'mumbai': 'IN',
        'chennai': 'IN',
        'hyderabad': 'IN',
        'pune': 'IN',
        'kolkata': 'IN',
        'ahmedabad': 'IN',
        'jaipur': 'IN',
        'kochi': 'IN',
        'hubli': 'IN',
        'mangalore': 'IN',
        'mysuru': 'IN',
        'udupi': 'IN',
        
        // UAE
        'dubai': 'AE',
        'abu dhabi': 'AE',
        'sharjah': 'AE',
        
        // Thailand
        'bangkok': 'TH',
        'phuket': 'TH',
        
        // Singapore
        'singapore': 'SG',
        
        // Malaysia
        'kuala lumpur': 'MY',
        'penang': 'MY',
        
        // Turkey
        'istanbul': 'TR',
        'ankara': 'TR',
        
        // Add more mappings as needed
    };
    
    const normalizedCity = city.toLowerCase().trim();
    return cityToCountry[normalizedCity] || null;
}

/**
 * Get compliance rules for a country
 */
export async function getComplianceRules(countryCode: string): Promise<ComplianceRule | null> {
    if (!countryCode) return null;
    
    const rule = await prisma.countryComplianceRule.findUnique({
        where: { countryCode: countryCode.toUpperCase() },
    });
    
    if (!rule || !rule.isActive) return null;
    
    return {
        countryCode: rule.countryCode,
        countryName: rule.countryName,
        requiredDocuments: JSON.parse(rule.requiredDocuments || '[]'),
        consentForms: rule.consentForms ? JSON.parse(rule.consentForms) : undefined,
        legalDisclaimers: rule.legalDisclaimers ? JSON.parse(rule.legalDisclaimers) : undefined,
        treatmentRules: rule.treatmentRules ? JSON.parse(rule.treatmentRules) : undefined,
        hospitalRequirements: rule.hospitalRequirements ? JSON.parse(rule.hospitalRequirements) : undefined,
        doctorRequirements: rule.doctorRequirements ? JSON.parse(rule.doctorRequirements) : undefined,
        regulatoryBody: rule.regulatoryBody || undefined,
        regulatoryWebsite: rule.regulatoryWebsite || undefined,
    };
}

/**
 * Apply compliance rules to a case
 * Automatically creates CaseCompliance record and applies requirements
 */
export async function applyComplianceRulesToCase(
    caseId: string,
    countryCode: string,
    treatmentType?: string | null
): Promise<{ success: boolean; complianceId?: string; error?: string }> {
    try {
        if (!countryCode) {
            return { success: false, error: 'Country code is required' };
        }
        
        const rules = await getComplianceRules(countryCode);
        if (!rules) {
            return { success: false, error: `No compliance rules found for country: ${countryCode}` };
        }
        
        // Filter documents by treatment type if specified
        let requiredDocs = rules.requiredDocuments;
        if (treatmentType) {
            requiredDocs = requiredDocs.filter(doc => 
                !doc.treatmentSpecific || doc.treatmentSpecific.includes(treatmentType.toLowerCase())
            );
        }
        
        // Filter consent forms by treatment type
        let requiredConsents = rules.consentForms || [];
        if (treatmentType) {
            requiredConsents = requiredConsents.filter(consent =>
                !consent.treatmentSpecific || consent.treatmentSpecific.includes(treatmentType.toLowerCase())
            );
        }
        
        // Filter disclaimers by treatment type
        let requiredDisclaimers = rules.legalDisclaimers || [];
        if (treatmentType) {
            requiredDisclaimers = requiredDisclaimers.filter(disclaimer =>
                !disclaimer.treatmentSpecific || disclaimer.treatmentSpecific.includes(treatmentType.toLowerCase())
            );
        }
        
        // Check if compliance record already exists
        const existingCompliance = await prisma.caseCompliance.findFirst({
            where: {
                caseId,
                complianceRule: {
                    countryCode: countryCode.toUpperCase(),
                },
            },
        });
        
        if (existingCompliance) {
            // Update existing compliance record
            const updated = await prisma.caseCompliance.update({
                where: { id: existingCompliance.id },
                data: {
                    documentsRequired: JSON.stringify(requiredDocs.map(d => d.type)),
                    consentsRequired: JSON.stringify(requiredConsents.map(c => c.name)),
                    status: 'PENDING',
                    updatedAt: new Date(),
                },
            });
            
            return { success: true, complianceId: updated.id };
        }
        
        // Get compliance rule ID
        const complianceRule = await prisma.countryComplianceRule.findUnique({
            where: { countryCode: countryCode.toUpperCase() },
        });
        
        if (!complianceRule) {
            return { success: false, error: 'Compliance rule not found' };
        }
        
        // Create new compliance record
        const compliance = await prisma.caseCompliance.create({
            data: {
                caseId,
                complianceRuleId: complianceRule.id,
                status: 'PENDING',
                documentsRequired: JSON.stringify(requiredDocs.map(d => d.type)),
                consentsRequired: JSON.stringify(requiredConsents.map(c => c.name)),
                documentsMissing: JSON.stringify(requiredDocs.map(d => d.type)), // Initially all are missing
                consentsMissing: JSON.stringify(requiredConsents.map(c => c.name)), // Initially all are missing
            },
        });
        
        // Update case with destination country
        await prisma.case.update({
            where: { id: caseId },
            data: {
                destinationCountry: countryCode.toUpperCase(),
            },
        });
        
        return { success: true, complianceId: compliance.id };
    } catch (error) {
        console.error('Error applying compliance rules:', error);
        return { success: false, error: 'Failed to apply compliance rules' };
    }
}

/**
 * Get compliance status for a case
 */
export async function getCaseComplianceStatus(caseId: string) {
    const compliance = await prisma.caseCompliance.findMany({
        where: { caseId },
        include: {
            complianceRule: true,
        },
    });
    
    return compliance;
}

/**
 * Calculate compliance score (0-100)
 */
export function calculateComplianceScore(compliance: any): number {
    if (!compliance) return 0;
    
    const requiredDocs = JSON.parse(compliance.documentsRequired || '[]');
    const submittedDocs = JSON.parse(compliance.documentsSubmitted || '[]');
    const requiredConsents = JSON.parse(compliance.consentsRequired || '[]');
    const signedConsents = JSON.parse(compliance.consentsSigned || '[]');
    
    const docScore = requiredDocs.length > 0
        ? (submittedDocs.length / requiredDocs.length) * 50
        : 50;
    
    const consentScore = requiredConsents.length > 0
        ? (signedConsents.length / requiredConsents.length) * 50
        : 50;
    
    return Math.round(docScore + consentScore);
}

