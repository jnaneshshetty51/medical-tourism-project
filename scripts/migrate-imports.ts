#!/usr/bin/env ts-node
/**
 * Migration script to update imports across the codebase
 * 
 * Usage:
 *   npx ts-node scripts/migrate-imports.ts
 * 
 * This script helps identify files that need import updates.
 * For safety, it only reports what needs to be changed.
 * Manual review and update is recommended.
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

interface ImportMapping {
    oldPattern: RegExp;
    newImport: string;
    description: string;
}

const IMPORT_MAPPINGS: ImportMapping[] = [
    {
        oldPattern: /from ['"]@\/lib\/prisma['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Prisma client',
    },
    {
        oldPattern: /from ['"]@\/lib\/admin-utils['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Admin utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/timeline-utils['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Timeline utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/case-export['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Case export utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/compliance-engine['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Compliance utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/email['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Email utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/notifications['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Notification utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/case-utils['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Case utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/storage['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'Storage utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/sms['"]/,
        newImport: "from '@medical-tourism-project/shared-utilities'",
        description: 'SMS utilities',
    },
    {
        oldPattern: /from ['"]@\/lib\/profile-validation['"]/,
        newImport: "from '@medical-tourism-project/shared-validation'",
        description: 'Profile validation',
    },
    {
        oldPattern: /from ['"]@\/lib\/doctor-validation['"]/,
        newImport: "from '@medical-tourism-project/shared-validation'",
        description: 'Doctor validation',
    },
    {
        oldPattern: /from ['"]@\/lib\/constants\/roles['"]/,
        newImport: "from '@medical-tourism-project/shared-constants'",
        description: 'Role constants',
    },
    {
        oldPattern: /from ['"]@\/lib\/constants\/case-status['"]/,
        newImport: "from '@medical-tourism-project/shared-constants'",
        description: 'Case status constants',
    },
];

interface FileReport {
    filePath: string;
    issues: Array<{
        line: number;
        oldImport: string;
        newImport: string;
        description: string;
    }>;
}

function scanFile(filePath: string): FileReport | null {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const issues: FileReport['issues'] = [];

    lines.forEach((line, index) => {
        IMPORT_MAPPINGS.forEach((mapping) => {
            if (mapping.oldPattern.test(line)) {
                issues.push({
                    line: index + 1,
                    oldImport: line.trim(),
                    newImport: line.replace(mapping.oldPattern, `from '${mapping.newImport}'`),
                    description: mapping.description,
                });
            }
        });
    });

    if (issues.length === 0) return null;

    return {
        filePath,
        issues,
    };
}

async function main() {
    console.log('🔍 Scanning for files with old imports...\n');

    // Find all TypeScript/TSX files
    const files = await glob('**/*.{ts,tsx}', {
        ignore: [
            '**/node_modules/**',
            '**/dist/**',
            '**/build/**',
            '**/.next/**',
            '**/libs/shared/**', // Already migrated
            '**/backend/api/**', // Already migrated
        ],
    });

    const reports: FileReport[] = [];
    let totalIssues = 0;

    files.forEach((file) => {
        const report = scanFile(file);
        if (report) {
            reports.push(report);
            totalIssues += report.issues.length;
        }
    });

    // Generate report
    console.log(`📊 Found ${reports.length} files with ${totalIssues} import issues\n`);

    reports.forEach((report) => {
        console.log(`\n📄 ${report.filePath}`);
        report.issues.forEach((issue) => {
            console.log(`   Line ${issue.line}: ${issue.description}`);
            console.log(`   ❌ ${issue.oldImport}`);
            console.log(`   ✅ ${issue.newImport}`);
        });
    });

    // Summary
    console.log(`\n\n📈 Summary:`);
    console.log(`   Files to update: ${reports.length}`);
    console.log(`   Total imports to fix: ${totalIssues}`);

    // Write report to file
    const reportPath = path.join(process.cwd(), 'IMPORT_MIGRATION_REPORT.txt');
    const reportContent = reports
        .map((report) => {
            return `${report.filePath}\n${report.issues.map((i) => `  Line ${i.line}: ${i.oldImport} → ${i.newImport}`).join('\n')}\n`;
        })
        .join('\n');

    fs.writeFileSync(reportPath, reportContent);
    console.log(`\n💾 Detailed report saved to: ${reportPath}`);
}

main().catch(console.error);
