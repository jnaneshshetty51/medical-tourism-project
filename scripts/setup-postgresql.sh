#!/bin/bash

# PostgreSQL Setup Script for Hostinger VPS
# Run with: sudo bash scripts/setup-postgresql.sh

set -e

echo "🚀 Starting PostgreSQL Setup..."

# Update system
echo "📦 Updating system packages..."
apt update
apt upgrade -y

# Install PostgreSQL
echo "📥 Installing PostgreSQL..."
apt install postgresql postgresql-contrib -y

# Start and enable PostgreSQL
echo "▶️  Starting PostgreSQL service..."
systemctl start postgresql
systemctl enable postgresql

# Get database credentials
read -p "Enter database name [medical_tourism]: " DB_NAME
DB_NAME=${DB_NAME:-medical_tourism}

read -p "Enter database user [medtourism_user]: " DB_USER
DB_USER=${DB_USER:-medtourism_user}

read -sp "Enter database password: " DB_PASSWORD
echo ""

# Create database and user
echo "🗄️  Creating database and user..."
sudo -u postgres psql <<EOF
CREATE DATABASE $DB_NAME;
CREATE USER $DB_USER WITH ENCRYPTED PASSWORD '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER DATABASE $DB_NAME OWNER TO $DB_USER;
\q
EOF

# Create backup directory
echo "📁 Creating backup directory..."
mkdir -p /var/backups/postgresql
chown postgres:postgres /var/backups/postgresql

# Create backup script
echo "📝 Creating backup script..."
cat > /usr/local/bin/pg_backup.sh <<'BACKUP_SCRIPT'
#!/bin/bash
BACKUP_DIR="/var/backups/postgresql"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="medical_tourism"
DB_USER="medtourism_user"

pg_dump -U $DB_USER -h localhost $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Keep only last 7 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup_$DATE.sql.gz"
BACKUP_SCRIPT

chmod +x /usr/local/bin/pg_backup.sh

# Add to crontab
echo "⏰ Setting up daily backups..."
(crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/pg_backup.sh") | crontab -

# Test connection
echo "🧪 Testing connection..."
sudo -u postgres psql -c "\l" | grep $DB_NAME && echo "✅ Database created successfully!"

echo ""
echo "✅ PostgreSQL setup complete!"
echo ""
echo "📋 Connection Details:"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"
echo "   Connection String: postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME?schema=public"
echo ""
echo "💾 Backups will run daily at 2 AM"
echo ""

