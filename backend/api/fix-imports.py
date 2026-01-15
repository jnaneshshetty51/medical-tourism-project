#!/usr/bin/env python3
"""
Script to fix import issues in route files
Replaces imports from @medical-tourism-project/shared-auth with middleware/auth imports
"""

import os
import re
from pathlib import Path

def calculate_relative_path(file_path, target="middleware/auth"):
    """Calculate relative path from route file to middleware/auth"""
    # Count depth: backend/api/src/routes/admin/file.ts = 4 levels deep
    parts = file_path.parts
    try:
        routes_idx = parts.index('routes')
        depth = len(parts) - routes_idx - 2  # -2 for filename and routes folder
        return '../' * depth + target
    except ValueError:
        return '../../middleware/auth'  # Default fallback

def fix_file(file_path):
    """Fix imports and types in a single file"""
    with open(file_path, 'r') as f:
        content = f.read()
    
    original = content
    rel_path = calculate_relative_path(file_path)
    
    # Skip if already fixed
    if f"from '{rel_path}'" in content or 'from "../../middleware/auth"' in content:
        return False
    
    # Replace import statement
    content = re.sub(
        r"import \{ authenticate, authorize \} from '@medical-tourism-project/shared-auth';",
        f"import {{ authenticate, requireAdmin, requireRole, AuthenticatedRequest }} from '{rel_path}';",
        content
    )
    
    # Replace Request with AuthenticatedRequest in function signatures
    content = re.sub(
        r'async \(req: Request, res: Response\)',
        'async (req: AuthenticatedRequest, res: Response)',
        content
    )
    
    # Replace authorize calls with requireAdmin or requireRole
    content = re.sub(
        r"authorize\(\[ROLES\.SUPER_ADMIN, ROLES\.STAFF\]\)",
        "requireAdmin",
        content
    )
    content = re.sub(
        r"authorize\(\[ROLES\.ADMIN\]\)",
        "requireAdmin",
        content
    )
    content = re.sub(
        r"authorize\(\[ROLES\.HOSPITAL\]\)",
        "requireRole(ROLES.HOSPITAL)",
        content
    )
    content = re.sub(
        r"authorize\(\[ROLES\.DOCTOR\]\)",
        "requireRole(ROLES.DOCTOR)",
        content
    )
    content = re.sub(
        r"authorize\(\[ROLES\.PATIENT\]\)",
        "requireRole(ROLES.PATIENT)",
        content
    )
    
    # Update Router import
    content = re.sub(
        r"import \{ Router, Request, Response \} from 'express';",
        "import { Router, Response } from 'express';",
        content
    )
    
    if content != original:
        with open(file_path, 'w') as f:
            f.write(content)
        return True
    return False

def main():
    routes_dir = Path('backend/api/src/routes')
    fixed_count = 0
    
    for file_path in routes_dir.rglob('*.ts'):
        if file_path.name.endswith('.test.ts') or file_path.name.endswith('.spec.ts'):
            continue
        
        if fix_file(file_path):
            print(f"Fixed: {file_path}")
            fixed_count += 1
    
    print(f"\nFixed {fixed_count} files")

if __name__ == '__main__':
    main()
