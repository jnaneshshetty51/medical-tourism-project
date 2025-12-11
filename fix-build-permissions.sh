#!/bin/bash
# Fix Next.js build permissions issue

echo "🔧 Fixing Next.js build permissions..."

# Navigate to project directory (adjust path as needed)
PROJECT_DIR="/home/deploy/apps/myapp/astraveda"
cd "$PROJECT_DIR" || exit 1

# Get current user
CURRENT_USER=$(whoami)
echo "Current user: $CURRENT_USER"

# Remove .next directory if it exists (will be recreated on build)
echo "Removing existing .next directory..."
rm -rf .next

# Fix ownership of project directory
echo "Fixing ownership of project directory..."
sudo chown -R $CURRENT_USER:$CURRENT_USER "$PROJECT_DIR"

# Set proper permissions
echo "Setting proper permissions..."
chmod -R 755 "$PROJECT_DIR"

# Ensure .git and node_modules have correct permissions
if [ -d "node_modules" ]; then
    chmod -R 755 node_modules
fi

if [ -d ".git" ]; then
    chmod -R 755 .git
fi

echo "✅ Permissions fixed!"
echo ""
echo "Now try running: npm run build"
