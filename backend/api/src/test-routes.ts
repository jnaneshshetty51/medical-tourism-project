/**
 * Test script to verify migrated routes
 * Run with: npm run test:routes
 * 
 * Set environment variables:
 * - API_BASE_URL (default: http://localhost:3001)
 * - TEST_EMAIL (default: admin@example.com)
 * - TEST_PASSWORD (default: password)
 */

// Use dynamic import for node-fetch (ESM compatibility)
let fetchFn: any;
async function initFetch() {
    if (!fetchFn) {
        try {
            const nodeFetch = await import('node-fetch');
            fetchFn = (nodeFetch as any).default || nodeFetch;
        } catch (error) {
            // Fallback to global fetch if available (Node 18+)
            fetchFn = globalThis.fetch || fetch;
        }
    }
    return fetchFn;
}

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001';
let authToken: string | null = null;

interface TestResult {
    name: string;
    passed: boolean;
    error?: string;
    response?: any;
}

const results: TestResult[] = [];

async function test(name: string, fn: () => Promise<any>): Promise<void> {
    try {
        const response = await fn();
        results.push({ name, passed: true, response });
        console.log(`✅ ${name}`);
    } catch (error: any) {
        results.push({ name, passed: false, error: error.message });
        console.error(`❌ ${name}: ${error.message}`);
    }
}

async function makeRequest(endpoint: string, options: any = {}) {
    await initFetch();
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
        'Content-Type': 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
        ...options.headers,
    };

    const requestOptions: any = {
        ...options,
        headers,
    };

    // Handle body for node-fetch
    if (options.body && typeof options.body === 'string') {
        requestOptions.body = options.body;
    }

    const response = await fetchFn(url, requestOptions);

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(`HTTP ${response.status}: ${JSON.stringify(error)}`);
    }

    return response.json();
}

async function runTests() {
    await initFetch();
    
    console.log('🧪 Testing Migrated Routes\n');
    console.log(`API Base URL: ${API_BASE_URL}\n`);

    // Test 1: Health Check
    await test('Health Check', async () => {
        return makeRequest('/health');
    });

    // Test 2: Login (get auth token)
    await test('Login', async () => {
        const response = await makeRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({
                email: process.env.TEST_EMAIL || 'admin@example.com',
                password: process.env.TEST_PASSWORD || 'password',
            }),
        });
        if (response.token) {
            authToken = response.token;
        }
        return response;
    });

    if (!authToken) {
        console.log('\n⚠️  No auth token received. Skipping authenticated tests.');
        printResults();
        return;
    }

    // Test 3: Get Current User
    await test('Get Current User', async () => {
        return makeRequest('/api/auth/me');
    });

    // Test 4: Admin Dashboard Next Actions
    await test('Admin Dashboard Next Actions', async () => {
        return makeRequest('/api/admin/dashboard/next-actions');
    });

    // Test 5: Admin Cases
    await test('Admin Cases List', async () => {
        return makeRequest('/api/admin/cases');
    });

    // Test 6: Admin Users
    await test('Admin Users List', async () => {
        return makeRequest('/api/admin/users');
    });

    // Test 7: Patient Cases
    await test('Patient Cases List', async () => {
        return makeRequest('/api/patient/cases');
    });

    // Test 8: Patient Dashboard
    await test('Patient Dashboard Next Actions', async () => {
        return makeRequest('/api/patient/dashboard/next-actions');
    });

    // Test 9: Hospital Cases
    await test('Hospital Cases List', async () => {
        return makeRequest('/api/hospital/cases');
    });

    // Test 10: Hospital Dashboard
    await test('Hospital Dashboard', async () => {
        return makeRequest('/api/hospital/dashboard');
    });

    // Test 11: Doctor Cases
    await test('Doctor Cases List', async () => {
        return makeRequest('/api/doctor/cases');
    });

    // Test 12: Notifications
    await test('Notifications List', async () => {
        return makeRequest('/api/notifications');
    });

    // Test 13: Social Proof Metrics
    await test('Social Proof Metrics', async () => {
        return makeRequest('/api/social-proof/metrics');
    });

    printResults();
}

function printResults() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 Test Results Summary');
    console.log('='.repeat(60));

    const passed = results.filter((r) => r.passed).length;
    const failed = results.filter((r) => !r.passed).length;

    console.log(`\n✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📈 Total: ${results.length}`);

    if (failed > 0) {
        console.log('\n❌ Failed Tests:');
        results
            .filter((r) => !r.passed)
            .forEach((r) => {
                console.log(`  - ${r.name}: ${r.error}`);
            });
    }

    console.log('\n' + '='.repeat(60));
}

// Run tests
runTests().catch((error) => {
    console.error('Fatal error running tests:', error);
    process.exit(1);
});
