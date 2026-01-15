export interface DocumentRequirement {
    type: string;
    description: string;
    mandatory: boolean;
    treatmentSpecific?: string[];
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
export declare function getCountryCodeFromCity(city: string): string | null;
/**
 * Get compliance rules for a country
 */
export declare function getComplianceRules(countryCode: string): Promise<ComplianceRule | null>;
/**
 * Check if case meets compliance requirements
 */
export declare function checkCaseCompliance(caseId: string): Promise<{
    compliant: boolean;
    missingDocuments: string[];
    missingConsents: string[];
    warnings: string[];
}>;
/**
 * Apply compliance rules to a case
 * Automatically creates CaseCompliance record and applies requirements
 */
export declare function applyComplianceRulesToCase(caseId: string, countryCode: string, treatmentType?: string | null): Promise<{
    success: boolean;
    complianceId?: string;
    error?: string;
}>;
/**
 * Get compliance status for a case
 */
export declare function getCaseComplianceStatus(caseId: string): Promise<({
    complianceRule: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        notes: string | null;
        countryCode: string;
        countryName: string;
        isActive: boolean;
        requiredDocuments: string;
        consentForms: string | null;
        legalDisclaimers: string | null;
        treatmentRules: string | null;
        hospitalRequirements: string | null;
        doctorRequirements: string | null;
        regulatoryBody: string | null;
        regulatoryWebsite: string | null;
        licenseRequirements: string | null;
        lastUpdated: Date | null;
        createdById: string | null;
    };
} & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    caseId: string;
    status: string;
    notes: string | null;
    complianceRuleId: string;
    complianceScore: number | null;
    documentsSubmitted: string | null;
    documentsRequired: string | null;
    documentsMissing: string | null;
    consentsSigned: string | null;
    consentsRequired: string | null;
    consentsMissing: string | null;
    disclaimersAcknowledged: string | null;
    lastReviewedAt: Date | null;
    lastReviewedBy: string | null;
})[]>;
/**
 * Calculate compliance score (0-100)
 */
export declare function calculateComplianceScore(compliance: any): number;
//# sourceMappingURL=compliance.d.ts.map