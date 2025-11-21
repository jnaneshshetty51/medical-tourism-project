#!/bin/bash

# Fix AdminLayout usage in all CMS pages
# Remove title prop and add h1 header instead

cd /Users/jnaneshshetty/Desktop/medical-tourism-project

# List of files to fix
files=(
  "src/app/admin/treatments/page.tsx"
  "src/app/admin/treatments/[id]/page.tsx"
  "src/app/admin/destinations/page.tsx"
  "src/app/admin/destinations/[id]/page.tsx"
  "src/app/admin/hospitals/page.tsx"
  "src/app/admin/hospitals/[id]/page.tsx"
  "src/app/admin/blog-posts/page.tsx"
  "src/app/admin/blog-posts/[id]/page.tsx"
  "src/app/admin/faqs/page.tsx"
  "src/app/admin/faqs/[id]/page.tsx"
  "src/app/admin/static-pages/page.tsx"
  "src/app/admin/static-pages/[id]/page.tsx"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "Processing $file..."
    # Use sed to remove title prop from AdminLayout
    sed -i '' 's/<AdminLayout title="[^"]*">/<AdminLayout>/g' "$file"
    sed -i '' 's/<AdminLayout title={[^}]*}>/<AdminLayout>/g' "$file"
  fi
done

echo "Done!"
