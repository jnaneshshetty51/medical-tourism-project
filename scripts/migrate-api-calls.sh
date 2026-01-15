#!/bin/bash

# Script to help identify and update API calls in the frontend
# This is a helper script - manual review is still required

echo "🔍 Finding API calls in frontend code..."
echo ""

# Find all fetch calls to /api/*
echo "📋 Files with direct /api/ calls:"
grep -r "fetch.*['\"]/api" src/ --include="*.ts" --include="*.tsx" | head -20

echo ""
echo "📋 Files with axios calls to /api/:"
grep -r "axios.*['\"]/api" src/ --include="*.ts" --include="*.tsx" | head -20

echo ""
echo "✅ Next steps:"
echo "1. Review the files listed above"
echo "2. Replace fetch('/api/...') with apiClient.get('/api/...')"
echo "3. Replace axios('/api/...') with apiClient.get('/api/...')"
echo "4. Import useApiAuth from '@/lib/api-auth' in components"
echo "5. Use the apiClient from useApiAuth() hook"
echo ""
echo "Example migration:"
echo "  Before: fetch('/api/patient/cases')"
echo "  After:  const { apiClient } = useApiAuth(); apiClient.get('/api/patient/cases')"
