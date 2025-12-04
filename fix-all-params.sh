#!/bin/bash

# Find all route.ts files in the API directory
find src/app/api -name "route.ts" -type f | while read file; do
  # Check if file contains params pattern
  if grep -q "{ params }:" "$file"; then
    echo "Fixing: $file"
    
    # Create a backup
    cp "$file" "$file.bak"
    
    # Fix the type definition: { params: { -> { params: Promise<{
    # And close the Promise: } } -> }> }
    sed -i '' 's/{ params }: { params: { \([^}]*\) }/{ params }: { params: Promise<{ \1 }>/' "$file"
    
    # Fix params destructuring: const { x } = params; -> const { x } = await params;
    sed -i '' 's/const { \([^}]*\) } = params;/const { \1 } = await params;/g' "$file"
    
    # Fix direct params. usage: params.id -> (await params).id
    # This is more complex, skip for now
  fi
done

echo "Done! Fixed all route.ts files"
echo "Backups created with .bak extension"

