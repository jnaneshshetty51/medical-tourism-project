#!/bin/bash

# Script to safely remove old Next.js API routes after migration verification
# WARNING: This will delete the old API routes. Make sure everything is tested first!

echo "⚠️  WARNING: This will remove old Next.js API routes!"
echo ""
echo "Before proceeding, ensure:"
echo "1. All routes have been migrated to Express backend"
echo "2. Frontend has been updated to use new API client"
echo "3. All functionality has been tested"
echo "4. You have a backup of the old routes"
echo ""

read -p "Do you want to continue? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Aborted."
    exit 0
fi

# Create backup directory
BACKUP_DIR="backup/api-routes-$(date +%Y%m%d-%H%M%S)"
echo "📦 Creating backup in $BACKUP_DIR..."
mkdir -p "$BACKUP_DIR"

# Backup old routes
if [ -d "src/app/api" ]; then
    echo "📋 Backing up src/app/api..."
    cp -r src/app/api "$BACKUP_DIR/"
    echo "✅ Backup created at $BACKUP_DIR/api"
else
    echo "⚠️  src/app/api directory not found. Nothing to backup."
fi

# Remove old routes
if [ -d "src/app/api" ]; then
    echo "🗑️  Removing old API routes..."
    rm -rf src/app/api
    echo "✅ Old API routes removed"
else
    echo "⚠️  src/app/api directory not found. Nothing to remove."
fi

echo ""
echo "✅ Done! Old routes backed up to: $BACKUP_DIR"
echo ""
echo "Next steps:"
echo "1. Test the application thoroughly"
echo "2. If everything works, you can delete the backup: rm -rf $BACKUP_DIR"
echo "3. If issues occur, restore: cp -r $BACKUP_DIR/api src/app/api"
