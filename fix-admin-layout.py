#!/usr/bin/env python3
import re

files_to_fix = [
    "/Users/jnaneshshetty/Desktop/medical-tourism-project/src/app/admin/hospitals/[id]/page.tsx",
    "/Users/jnaneshshetty/Desktop/medical-tourism-project/src/app/admin/cases/[id]/page.tsx",
    "/Users/jnaneshshetty/Desktop/medical-tourism-project/src/app/admin/treatments/[id]/page.tsx",
    "/Users/jnaneshshetty/Desktop/medical-tourism-project/src/app/admin/static-pages/[id]/page.tsx",
]

for filepath in files_to_fix:
    try:
        with open(filepath, 'r') as f:
            content = f.read()
        
        # Pattern to match <AdminLayout title={...}>
        # This handles both simple strings and template literals
        pattern = r'<AdminLayout\s+title=\{[^}]+\}>'
        replacement = '<AdminLayout>'
        
        new_content = re.sub(pattern, replacement, content)
        
        if new_content != content:
            with open(filepath, 'w') as f:
                f.write(new_content)
            print(f"Fixed: {filepath}")
        else:
            print(f"No changes needed: {filepath}")
    except Exception as e:
        print(f"Error processing {filepath}: {e}")

print("Done!")
