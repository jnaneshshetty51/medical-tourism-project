export interface ExportOptions {
    format: 'json' | 'csv' | 'pdf';
    includeSensitive: boolean;
    purpose: 'general' | 'legal' | 'audit' | 'insurance';
    exportedBy: string;
    exportedAt: Date;
}
export interface CaseExportData {
    case: any;
    patient: any;
    medical: any;
    communication: any;
    financial: any;
    documents: any;
    timeline: any;
    metadata: {
        exportedAt: string;
        exportedBy: string;
        format: string;
        purpose: string;
        version: string;
    };
}
/**
 * Generate comprehensive case export
 */
export declare function generateCaseExport(caseData: any, options: ExportOptions): Promise<string | object>;
//# sourceMappingURL=case-export.d.ts.map