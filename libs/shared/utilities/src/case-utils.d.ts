/**
 * Generates a human-readable case reference number.
 * Format: CASE-{YEAR}-{RANDOM}
 * Example: CASE-2024-X92B7
 */
export declare function generateCaseReference(): string;
/**
 * Format case reference for display
 */
export declare function formatCaseReference(caseRef: string): string;
/**
 * Parse case reference to extract year
 */
export declare function getCaseYear(caseRef: string): number | null;
//# sourceMappingURL=case-utils.d.ts.map