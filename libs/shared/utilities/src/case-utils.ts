import { customAlphabet } from 'nanoid';

// Use a custom alphabet for cleaner IDs (no ambiguous chars like 0/O, 1/l)
const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const nanoid = customAlphabet(alphabet, 5);

/**
 * Generates a human-readable case reference number.
 * Format: CASE-{YEAR}-{RANDOM}
 * Example: CASE-2024-X92B7
 */
export function generateCaseReference(): string {
    const year = new Date().getFullYear();
    const randomPart = nanoid();
    return `CASE-${year}-${randomPart}`;
}

/**
 * Format case reference for display
 */
export function formatCaseReference(caseRef: string): string {
    return caseRef || 'N/A';
}

/**
 * Parse case reference to extract year
 */
export function getCaseYear(caseRef: string): number | null {
    const match = caseRef.match(/CASE-(\d{4})-/);
    return match ? parseInt(match[1], 10) : null;
}
