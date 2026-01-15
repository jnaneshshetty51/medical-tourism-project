# Unified Backend & Storage Architecture

## Overview

Your medical tourism project has a **unified backend architecture** where all applications (web and mobile) connect to the same backend API and storage systems. Changes made anywhere are reflected in real-time across all platforms.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    UNIFIED BACKEND LAYER                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐    ┌──────────────────┐                   │
│  │  Express API     │    │  Realtime Server │                   │
│  │  (Port 3001)     │    │  (Port 3002)     │                   │
│  │                  │    │                  │                   │
│  │  - REST API      │    │  - Socket.IO     │                   │
│  │  - Auth          │    │  - WebRTC        │                   │
│  │  - Business Logic│    │  - Chat          │                   │
│  └────────┬─────────┘    └────────┬─────────┘                   │
│           │                         │                             │
│           └──────────┬──────────────┘                             │
│                      │                                            │
│           ┌──────────▼──────────┐                                 │
│           │   Shared Prisma     │                                 │
│           │   Database Client    │                                 │
│           │   (SQLite/Postgres)  │                                 │
│           └──────────┬───────────┘                                 │
│                      │                                            │
│           ┌──────────▼──────────┐                                 │
│           │   MinIO Storage      │                                 │
│           │   (S3-Compatible)    │                                 │
│           └─────────────────────┘                                 │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
           │                    │                    │
           │                    │                    │
    ┌──────▼──────┐    ┌───────▼──────┐   ┌───────▼──────┐
    │  Web Apps    │    │ Mobile Apps   │   │  Next.js API │
    │  (Next.js)   │    │ (React Native)│   │  Routes      │
    │              │    │               │   │              │
    │  - Patient   │    │ - Patient     │   │  - Proxies   │
    │  - Doctor    │    │ - Doctor      │   │  - SSR       │
    │  - Hospital  │    │ - Hospital    │   │              │
    │  - Admin     │    │               │   │              │
    └──────────────┘    └───────────────┘   └──────────────┘
```

## 1. Unified Backend API

### Express Backend Server (`backend/api/`)
- **Port**: 3001 (default)
- **Base URL**: `http://localhost:3001` (configurable via `NEXT_PUBLIC_API_URL`)
- **All clients connect to the same backend**:
  - Web apps use `src/lib/api-client.ts` → points to Express backend
  - Mobile apps use `libs/mobile/shared/src/services/api-client.ts` → points to Express backend
  - Next.js API routes can proxy to Express backend or use Prisma directly

### API Endpoints Structure
```
/api/auth          - Authentication (login, register, password reset)
/api/patient      - Patient-specific endpoints
/api/doctor        - Doctor-specific endpoints
/api/hospital     - Hospital-specific endpoints
/api/admin         - Admin endpoints
/api/upload         - File uploads
/api/notifications  - Push notifications
/api/social-proof   - Social proof features
/api/webhooks       - External webhooks
```

## 2. Unified Database

### Prisma ORM with Shared Client
- **Location**: `libs/shared/utilities/src/prisma.ts`
- **Singleton Pattern**: Single Prisma client instance shared across all services
- **Database**: SQLite (development) / PostgreSQL (production)
- **Connection String**: `DATABASE_URL` environment variable

```typescript
// All services use the same Prisma client
import { prisma } from '@medical-tourism-project/shared-utilities';

// Backend API uses it
import { prisma } from '@medical-tourism-project/shared-utilities';

// Next.js API routes use it
import prisma from '@/lib/prisma'; // Re-exports shared client
```

### Database Schema
- **Single source of truth**: `prisma/schema.prisma`
- All models defined once
- Migrations applied to the same database
- All apps read/write to the same database

## 3. Unified File Storage

### AWS S3 (Object Storage)
- **Service**: Amazon S3
- **Buckets**:
  - `medical-tourism-documents` - Patient documents, medical records (private)
  - `medical-tourism-images` - Treatment images, hospital photos (public-read)
  - `medical-tourism-avatars` - User profile pictures (public-read)
- **Optional**: CloudFront CDN for faster content delivery

### Storage Client
- **Shared Implementation**: `libs/shared/utilities/src/storage.ts`
- **Used by**:
  - Backend API for file uploads
  - Next.js API routes for file handling
  - All services access the same AWS S3 buckets

```typescript
// All services use the same storage functions
import { uploadFile, deleteFile, getPresignedUrl } 
  from '@medical-tourism-project/shared-utilities';
```

## 4. Real-Time Synchronization

### WebSocket Server (`backend/realtime/`)
- **Port**: 3002 (default)
- **Technology**: Socket.IO
- **Features**:
  - Real-time chat messaging
  - Video call signaling (WebRTC)
  - Live notifications
  - Appointment updates

### Real-Time Events
When data changes in the database, real-time events are emitted:

1. **Chat Messages**: Instant delivery via Socket.IO
   - Web apps: `src/components/chat/LiveChatWidget.tsx`
   - Mobile apps: `libs/mobile/shared/src/hooks/useWebRTC.ts`

2. **Appointment Updates**: Real-time notifications
   - Changes trigger Socket.IO events
   - All connected clients receive updates

3. **Case Status Changes**: Live updates
   - Status changes broadcast to relevant users
   - Dashboard widgets update automatically

4. **Video Calls**: WebRTC signaling
   - Signaling server coordinates connections
   - Both web and mobile apps use the same signaling server

## 5. Client Connections

### Web Applications (Next.js)
```typescript
// src/lib/api-client.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
// All web apps connect to the same Express backend
```

### Mobile Applications (React Native)
```typescript
// apps/mobile-*-app/src/services/api/client.ts
import { createApiClient } from '@medical-tourism-project/mobile-shared';
const apiClient = createApiClient({
  baseURL: config.API_BASE_URL, // Points to same Express backend
  timeout: 30000,
});
```

### Configuration
- **Web Apps**: `NEXT_PUBLIC_API_URL` environment variable
- **Mobile Apps**: `EXPO_PUBLIC_API_URL` environment variable
- **Both point to the same backend**: `http://localhost:3001` (or production URL)

## 6. Data Flow Example

### Example: Patient Updates Appointment

1. **Mobile App** → POST `/api/patient/appointments/{id}/reschedule`
   - Request goes to Express backend (port 3001)
   - Backend updates Prisma database
   - Database change triggers Socket.IO event

2. **Database Update** → Prisma writes to SQLite/PostgreSQL
   - Single source of truth updated
   - All future queries see the change

3. **Real-Time Notification** → Socket.IO broadcasts event
   - Web app receives update via Socket.IO
   - Other mobile apps receive update
   - Dashboard widgets refresh automatically

4. **File Storage** → If documents uploaded
   - Files stored in MinIO
   - Same storage accessible to all apps
   - URLs shared across platforms

## 7. Benefits of Unified Architecture

✅ **Single Source of Truth**
- One database, one storage system
- No data synchronization issues
- Consistent data across all platforms

✅ **Real-Time Updates**
- Changes propagate instantly
- Socket.IO ensures all clients stay in sync
- No polling or manual refresh needed

✅ **Shared Business Logic**
- All validation in backend
- Consistent rules across platforms
- Easier to maintain and update

✅ **Unified Authentication**
- Same auth tokens work everywhere
- Single session management
- Consistent security policies

✅ **Centralized File Storage**
- Files accessible from any platform
- Consistent URLs and access patterns
- Single backup and recovery point

## 8. Environment Configuration

### Development
```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:3001
EXPO_PUBLIC_API_URL=http://localhost:3001

# Database
DATABASE_URL=file:./dev.db  # SQLite for dev

# Storage
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents
AWS_S3_BUCKET_IMAGES=medical-tourism-images
AWS_S3_BUCKET_AVATARS=medical-tourism-avatars
```

### Production
```env
# Backend API
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
EXPO_PUBLIC_API_URL=https://api.yourdomain.com

# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# Storage
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET_DOCUMENTS=medical-tourism-documents
AWS_S3_BUCKET_IMAGES=medical-tourism-images
AWS_S3_BUCKET_AVATARS=medical-tourism-avatars
AWS_CLOUDFRONT_URL=https://your-cloudfront-domain.cloudfront.net
```

## 9. Verification Checklist

To verify your unified architecture:

- [x] All web apps use `src/lib/api-client.ts` → Express backend
- [x] All mobile apps use shared API client → Express backend
- [x] All services use `@medical-tourism-project/shared-utilities` Prisma client
- [x] All file uploads go through AWS S3 storage
- [x] Real-time features use Socket.IO server
- [x] Single database schema (`prisma/schema.prisma`)
- [x] Environment variables point to same backend URL

## 10. Current Status

✅ **Unified Backend**: Express API on port 3001
✅ **Unified Database**: Prisma with shared client
✅ **Unified Storage**: AWS S3 for all file storage
✅ **Real-Time**: Socket.IO server on port 3002
✅ **Mobile Apps**: All connect to same backend
✅ **Web Apps**: All connect to same backend

## Conclusion

Your architecture is **fully unified**. All applications (web and mobile) connect to:
- The same Express backend API
- The same Prisma database
- The same MinIO storage
- The same Socket.IO real-time server

**Any change made anywhere is immediately reflected everywhere** through:
1. Direct database updates (instant for next query)
2. Socket.IO real-time events (instant for connected clients)
3. Shared storage (files accessible from all platforms)

This ensures data consistency, real-time synchronization, and a seamless experience across all platforms.
