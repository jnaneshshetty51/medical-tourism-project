#!/bin/bash

# Script to fix all import issues in route files
# Changes imports from @medical-tourism-project/shared-auth to ../../middleware/auth

find backend/api/src/routes -name "*.ts" -type f | while read file; do
    # Skip if already fixed
    if grep -q "from '../../middleware/auth'" "$file" 2>/dev/null; then
        continue
    fi
    
    # Check if file imports from shared-auth
    if grep -q "from '@medical-tourism-project/shared-auth'" "$file"; then
        echo "Fixing: $file"
        
        # Calculate relative path depth
        depth=$(echo "$file" | sed 's|[^/]||g' | wc -c)
        depth=$((depth - 4)) # Subtract 'backend/api/src/routes'
        
        # Build relative path
        rel_path=""
        for ((i=0; i<depth; i++)); do
            rel_path="../$rel_path"
        done
        rel_path="${rel_path}middleware/auth"
        
        # Replace imports
        sed -i.bak "s|from '@medical-tourism-project/shared-auth'|from '$rel_path'|g" "$file"
        
        # Replace authorize with requireAdmin or requireRole based on context
        # This is a simple replacement - may need manual adjustment
        sed -i.bak "s|authorize(\[ROLES\.SUPER_ADMIN, ROLES\.STAFF\])|requireAdmin|g" "$file"
        sed -i.bak "s|authorize(\[ROLES\.ADMIN\])|requireAdmin|g" "$file"
        sed -i.bak "s|authorize(\[ROLES\.HOSPITAL\])|requireRole(ROLES.HOSPITAL)|g" "$file"
        sed -i.bak "s|authorize(\[ROLES\.DOCTOR\])|requireRole(ROLES.DOCTOR)|g" "$file"
        sed -i.bak "s|authorize(\[ROLES\.PATIENT\])|requireRole(ROLES.PATIENT)|g" "$file"
        
        # Replace Request with AuthenticatedRequest
        sed -i.bak "s|async (req: Request,|async (req: AuthenticatedRequest,|g" "$file"
        
        # Update imports
        sed -i.bak "s|import { Router, Request, Response }|import { Router, Response }|g" "$file"
        sed -i.bak "s|import { authenticate, authorize }|import { authenticate, requireAdmin, requireRole, AuthenticatedRequest }|g" "$file"
        
        # Clean up backup files
        rm -f "$file.bak"
    fi
done

echo "Done fixing imports!"
