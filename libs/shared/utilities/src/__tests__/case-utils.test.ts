import { generateCaseReference, formatCaseReference, getCaseYear } from '../case-utils';

describe('case-utils', () => {
  describe('generateCaseReference', () => {
    it('should generate a case reference with correct format', () => {
      const ref = generateCaseReference();
      expect(ref).toMatch(/^CASE-\d{4}-[A-Z0-9]{5}$/);
    });

    it('should include current year in reference', () => {
      const ref = generateCaseReference();
      const year = new Date().getFullYear();
      expect(ref).toContain(`CASE-${year}-`);
    });

    it('should generate unique references', () => {
      const ref1 = generateCaseReference();
      const ref2 = generateCaseReference();
      expect(ref1).not.toBe(ref2);
    });
  });

  describe('formatCaseReference', () => {
    it('should return the reference as-is when provided', () => {
      const ref = 'CASE-2024-ABC12';
      expect(formatCaseReference(ref)).toBe(ref);
    });

    it('should return "N/A" when reference is empty', () => {
      expect(formatCaseReference('')).toBe('N/A');
    });

    it('should return "N/A" when reference is null', () => {
      expect(formatCaseReference(null as any)).toBe('N/A');
    });
  });

  describe('getCaseYear', () => {
    it('should extract year from valid case reference', () => {
      const ref = 'CASE-2024-ABC12';
      expect(getCaseYear(ref)).toBe(2024);
    });

    it('should return null for invalid format', () => {
      expect(getCaseYear('INVALID-REF')).toBeNull();
    });

    it('should return null for empty string', () => {
      expect(getCaseYear('')).toBeNull();
    });

    it('should handle different years', () => {
      expect(getCaseYear('CASE-2023-XYZ99')).toBe(2023);
      expect(getCaseYear('CASE-2025-ABC12')).toBe(2025);
    });
  });
});
