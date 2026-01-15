"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCaseReference = generateCaseReference;
exports.formatCaseReference = formatCaseReference;
exports.getCaseYear = getCaseYear;
const nanoid_1 = require("nanoid");
// Use a custom alphabet for cleaner IDs (no ambiguous chars like 0/O, 1/l)
const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const nanoid = (0, nanoid_1.customAlphabet)(alphabet, 5);
/**
 * Generates a human-readable case reference number.
 * Format: CASE-{YEAR}-{RANDOM}
 * Example: CASE-2024-X92B7
 */
function generateCaseReference() {
    const year = new Date().getFullYear();
    const randomPart = nanoid();
    return `CASE-${year}-${randomPart}`;
}
/**
 * Format case reference for display
 */
function formatCaseReference(caseRef) {
    return caseRef || 'N/A';
}
/**
 * Parse case reference to extract year
 */
function getCaseYear(caseRef) {
    const match = caseRef.match(/CASE-(\d{4})-/);
    return match ? parseInt(match[1], 10) : null;
}
//# sourceMappingURL=case-utils.js.map