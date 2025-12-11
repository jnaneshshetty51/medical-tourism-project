#!/bin/bash

# MinIO Setup Script for Hostinger VPS
# Run with: sudo bash scripts/setup-minio.sh

set -e

echo "🚀 Starting MinIO Setup..."

# Create MinIO user
echo "👤 Creating MinIO user..."
if ! id "minio-user" &>/dev/null; then
    useradd -r -s /bin/false minio-user
    echo "✅ MinIO user created"
else
    echo "ℹ️  MinIO user already exists"
fi

# Create directories
echo "📁 Creating directories..."
mkdir -p /opt/minio/data
mkdir -p /opt/minio/config
chown -R minio-user:minio-user /opt/minio

# Download MinIO
echo "📥 Downloading MinIO..."
cd /tmp
if [ ! -f minio ]; then
    wget -q https://dl.min.io/server/minio/release/linux-amd64/minio
    chmod +x minio
    mv minio /usr/local/bin/
    echo "✅ MinIO downloaded"
else
    echo "ℹ️  MinIO already downloaded"
fi

# Get credentials
read -p "Enter MinIO Access Key [minioadmin]: " MINIO_ACCESS_KEY
MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY:-minioadmin}

read -sp "Enter MinIO Secret Key [minioadmin]: " MINIO_SECRET_KEY
echo ""
MINIO_SECRET_KEY=${MINIO_SECRET_KEY:-minioadmin}

# Create systemd service
echo "⚙️  Creating MinIO service..."
cat > /etc/systemd/system/minio.service <<EOF
[Unit]
Description=MinIO Object Storage
After=network.target

[Service]
Type=simple
User=minio-user
Group=minio-user
Environment="MINIO_ROOT_USER=$MINIO_ACCESS_KEY"
Environment="MINIO_ROOT_PASSWORD=$MINIO_SECRET_KEY"
ExecStart=/usr/local/bin/minio server /opt/minio/data --console-address ":9001"
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

# Set proper permissions
chmod 600 /etc/systemd/system/minio.service

# Reload systemd and start MinIO
echo "🔄 Starting MinIO service..."
systemctl daemon-reload
systemctl start minio
systemctl enable minio

# Wait for MinIO to start
sleep 3

# Check status
if systemctl is-active --quiet minio; then
    echo "✅ MinIO is running"
else
    echo "❌ MinIO failed to start. Check logs with: sudo journalctl -u minio -f"
    exit 1
fi

# Configure firewall
echo "🔥 Configuring firewall..."
if command -v ufw &> /dev/null; then
    ufw allow 9000/tcp comment 'MinIO API'
    ufw allow 9001/tcp comment 'MinIO Console'
    echo "✅ Firewall rules added"
fi

# Install MinIO client
echo "📥 Installing MinIO client..."
if [ ! -f /usr/local/bin/mc ]; then
    cd /tmp
    wget -q https://dl.min.io/client/mc/release/linux-amd64/mc
    chmod +x mc
    mv mc /usr/local/bin/
    echo "✅ MinIO client installed"
fi

# Configure MinIO client
echo "⚙️  Configuring MinIO client..."
mc alias set local http://localhost:9000 $MINIO_ACCESS_KEY $MINIO_SECRET_KEY 2>/dev/null || true

# Create buckets
echo "🪣 Creating buckets..."
sleep 2  # Wait for MinIO to be fully ready

mc mb local/documents 2>/dev/null || echo "ℹ️  documents bucket may already exist"
mc mb local/images 2>/dev/null || echo "ℹ️  images bucket may already exist"
mc mb local/avatars 2>/dev/null || echo "ℹ️  avatars bucket may already exist"

# Set bucket policies (private by default)
echo "🔒 Setting bucket policies..."
mc anonymous set download local/documents 2>/dev/null || true
mc anonymous set download local/images 2>/dev/null || true
mc anonymous set download local/avatars 2>/dev/null || true

echo ""
echo "✅ MinIO setup complete!"
echo ""
echo "📋 Access Details:"
echo "   API Endpoint: http://$(hostname -I | awk '{print $1}'):9000"
echo "   Console: http://$(hostname -I | awk '{print $1}'):9001"
echo "   Access Key: $MINIO_ACCESS_KEY"
echo "   Secret Key: $MINIO_SECRET_KEY"
echo ""
echo "🪣 Buckets created:"
echo "   - documents"
echo "   - images"
echo "   - avatars"
echo ""
echo "🧪 Test connection:"
echo "   mc ls local"
echo ""

