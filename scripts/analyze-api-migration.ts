#!/usr/bin/env tsx
/**
 * Script to analyze Next.js API routes and compare with Express backend
 * Identifies routes that need to be migrated
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

interface RouteInfo {
    path: string;
    methods: string[];
    filePath: string;
}

// Get all Next.js API routes
async function getNextJsRoutes(): Promise<RouteInfo[]> {
    const routeFiles = await glob('src/app/api/**/route.ts', {
        ignore: ['node_modules/**', '.next/**'],
    });

    const routes: RouteInfo[] = [];

    for (const filePath of routeFiles) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const methods: string[] = [];

        // Check for exported functions (Next.js App Router uses named exports)
        if (content.includes('export async function GET')) methods.push('GET');
        if (content.includes('export async function POST')) methods.push('POST');
        if (content.includes('export async function PUT')) methods.push('PUT');
        if (content.includes('export async function PATCH')) methods.push('PATCH');
        if (content.includes('export async function DELETE')) methods.push('DELETE');

        // Convert file path to API route path
        // src/app/api/admin/cases/route.ts -> /api/admin/cases
        let routePath = filePath
            .replace('src/app/api', '/api')
            .replace('/route.ts', '')
            .replace(/\[(\w+)\]/g, ':$1'); // Convert [id] to :id

        routes.push({
            path: routePath,
            methods,
            filePath,
        });
    }

    return routes;
}

// Get all Express backend routes
async function getExpressRoutes(): Promise<RouteInfo[]> {
    const routeFiles = await glob('backend/api/src/routes/**/*.ts', {
        ignore: ['node_modules/**', '**/index.ts'],
    });

    const routes: RouteInfo[] = [];

    for (const filePath of routeFiles) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const methods: string[] = [];

        // Check for Express route methods
        if (content.includes('router.get(') || content.includes('router.get(')) methods.push('GET');
        if (content.includes('router.post(')) methods.push('POST');
        if (content.includes('router.put(')) methods.push('PUT');
        if (content.includes('router.patch(')) methods.push('PATCH');
        if (content.includes('router.delete(')) methods.push('DELETE');

        // Try to extract route path from file structure
        // backend/api/src/routes/admin/cases.ts -> /api/admin/cases
        let routePath = filePath
            .replace('backend/api/src/routes', '/api')
            .replace('.ts', '');

        // Handle nested routes (e.g., dashboard/widgets.ts -> /api/admin/dashboard/widgets)
        const parts = routePath.split('/');
        const lastPart = parts[parts.length - 1];

        // Check if it's a detail route (e.g., cases-detail.ts -> /api/admin/cases/:id)
        if (lastPart.includes('-detail')) {
            const baseRoute = lastPart.replace('-detail', '');
            routePath = parts.slice(0, -1).join('/') + '/' + baseRoute + '/:id';
        } else if (lastPart.includes('-')) {
            // Handle kebab-case routes
            routePath = parts.join('/');
        }

        routes.push({
            path: routePath,
            methods,
            filePath,
        });
    }

    return routes;
}

// Compare routes
function compareRoutes(nextJsRoutes: RouteInfo[], expressRoutes: RouteInfo[]) {
    const expressRoutePaths = new Set(
        expressRoutes.map(r => r.path.toLowerCase())
    );

    const missing: RouteInfo[] = [];
    const existing: RouteInfo[] = [];

    for (const route of nextJsRoutes) {
        // Normalize paths for comparison
        const normalizedPath = route.path.toLowerCase();
        
        // Check if similar route exists (accounting for :id vs [id])
        const routeExists = expressRoutePaths.has(normalizedPath) ||
            expressRoutePaths.has(normalizedPath.replace(/\[(\w+)\]/g, ':$1')) ||
            expressRoutePaths.has(normalizedPath.replace(/:(\w+)/g, '[$1]'));

        if (routeExists) {
            existing.push(route);
        } else {
            missing.push(route);
        }
    }

    return { missing, existing };
}

async function main() {
    console.log('🔍 Analyzing API routes migration...\n');

    const nextJsRoutes = await getNextJsRoutes();
    const expressRoutes = await getExpressRoutes();

    console.log(`📊 Found ${nextJsRoutes.length} Next.js API routes`);
    console.log(`📊 Found ${expressRoutes.length} Express backend routes\n`);

    const { missing, existing } = compareRoutes(nextJsRoutes, expressRoutes);

    console.log(`✅ ${existing.length} routes already exist in Express backend`);
    console.log(`⚠️  ${missing.length} routes need to be migrated\n`);

    // Group missing routes by category
    const grouped: Record<string, RouteInfo[]> = {};
    for (const route of missing) {
        const category = route.path.split('/')[2] || 'other'; // /api/{category}/...
        if (!grouped[category]) {
            grouped[category] = [];
        }
        grouped[category].push(route);
    }

    console.log('📋 Missing routes by category:\n');
    for (const [category, routes] of Object.entries(grouped).sort()) {
        console.log(`\n${category.toUpperCase()} (${routes.length} routes):`);
        for (const route of routes.slice(0, 20)) { // Show first 20
            console.log(`  ${route.path} [${route.methods.join(', ')}]`);
        }
        if (routes.length > 20) {
            console.log(`  ... and ${routes.length - 20} more`);
        }
    }

    // Write detailed report
    const reportPath = path.join(process.cwd(), 'API_MIGRATION_REPORT.txt');
    const reportContent = [
        'API Migration Report',
        '='.repeat(60),
        `Generated: ${new Date().toISOString()}`,
        '',
        `Total Next.js Routes: ${nextJsRoutes.length}`,
        `Total Express Routes: ${expressRoutes.length}`,
        `Routes Already Migrated: ${existing.length}`,
        `Routes Needing Migration: ${missing.length}`,
        '',
        '='.repeat(60),
        'MISSING ROUTES TO MIGRATE',
        '='.repeat(60),
        '',
        ...missing.map(r => `${r.path} [${r.methods.join(', ')}]\n  File: ${r.filePath}`),
    ].join('\n');

    fs.writeFileSync(reportPath, reportContent);
    console.log(`\n💾 Detailed report saved to: ${reportPath}`);
}

main().catch(console.error);
