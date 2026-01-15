# Patient Dashboard Enhancement Plan

**Date:** January 2025  
**Status:** Planning  
**Priority:** High

---

## Overview

This document outlines the implementation plan for the remaining missing features in the Patient App Dashboard. The dashboard currently has API integration but lacks real-time updates, advanced analytics, and some widgets.

---

## Missing Features Analysis

### 1. Real-time Updates (Socket.io Integration) ⚠️ HIGH PRIORITY

**Current Status:**
- ✅ `socket.io-client` package installed
- ✅ Backend has Socket.io real-time service (`backend/realtime/`)
- ❌ No Socket.io connection in dashboard
- ❌ No real-time event listeners

**Implementation Plan:**

#### Step 1: Create Socket.io Hook
**File:** `src/hooks/useSocket.ts`

```typescript
import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { config } from '../config/env';

export function useSocket() {
  const { token, user } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!token || !user) return;

    const socket = io(config.API_URL.replace(':3001', ':3002'), {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected');
      socket.emit('join', { userId: user.id, role: 'PATIENT' });
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, [token, user]);

  return socketRef.current;
}
```

#### Step 2: Create Real-time Dashboard Hook
**File:** `src/hooks/useDashboardRealtime.ts`

```typescript
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from './useSocket';

export function useDashboardRealtime() {
  const socket = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket) return;

    // Listen for case updates
    socket.on('case:updated', (data) => {
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-cases'] });
    });

    // Listen for new quotes
    socket.on('quote:created', (data) => {
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-quotes'] });
    });

    // Listen for new messages
    socket.on('message:new', (data) => {
      queryClient.invalidateQueries({ queryKey: ['patient-messages'] });
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
    });

    // Listen for new notifications
    socket.on('notification:new', (data) => {
      queryClient.invalidateQueries({ queryKey: ['patient-notifications'] });
    });

    // Listen for appointment updates
    socket.on('appointment:updated', (data) => {
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
    });

    return () => {
      socket.off('case:updated');
      socket.off('quote:created');
      socket.off('message:new');
      socket.off('notification:new');
      socket.off('appointment:updated');
    };
  }, [socket, queryClient]);
}
```

#### Step 3: Integrate into Dashboard
**File:** `src/app/(tabs)/journey/index.tsx`

Add:
```typescript
import { useDashboardRealtime } from '../../../hooks/useDashboardRealtime';

// Inside component:
useDashboardRealtime(); // Enable real-time updates
```

**Estimated Effort:** 1-2 days  
**Dependencies:** Backend Socket.io service must be running

---

### 2. Automatic Background Data Polling ⚠️ MEDIUM PRIORITY

**Current Status:**
- ✅ React Query has `refetchInterval` option
- ❌ Not implemented in dashboard

**Implementation Plan:**

#### Update Dashboard Queries
**File:** `src/app/(tabs)/journey/index.tsx`

```typescript
// Add refetchInterval to queries
const { data: dashboardData } = useQuery({
  queryKey: ['patient-dashboard'],
  queryFn: () => dashboardService.getDashboard(),
  staleTime: 30000,
  refetchInterval: 60000, // Poll every 60 seconds when app is active
  refetchIntervalInBackground: false, // Don't poll in background
});
```

**Estimated Effort:** 30 minutes  
**Note:** This is a fallback if Socket.io is unavailable

---

### 3. Advanced Analytics (Activate Archived Code) ⚠️ MEDIUM PRIORITY

**Current Status:**
- ✅ Analytics screen exists in `_archive/analytics.tsx`
- ✅ Analytics service exists (`src/services/api/analytics.ts`)
- ✅ Backend endpoint exists (`/api/patient/analytics`)
- ❌ Screen is archived, not accessible

**Implementation Plan:**

#### Step 1: Move Analytics Screen
```bash
# Move from archive to active
mv apps/mobile-patient-app/src/app/(tabs)/_archive/analytics.tsx \
   apps/mobile-patient-app/src/app/(tabs)/analytics.tsx
```

#### Step 2: Add Navigation Link
**File:** `src/app/(tabs)/journey/index.tsx`

Add analytics link in quick actions or as a widget.

#### Step 3: Enhance Analytics Screen
- Add charts using `react-native-chart-kit` or `recharts`
- Add date range filters
- Add export functionality

**Estimated Effort:** 2-3 days  
**Dependencies:** Chart library installation

---

### 4. Charts and Visualizations for Trends ⚠️ MEDIUM PRIORITY

**Current Status:**
- ❌ No chart library installed
- ❌ No visualizations in dashboard

**Implementation Plan:**

#### Step 1: Install Chart Library
```bash
cd apps/mobile-patient-app
npm install react-native-chart-kit react-native-svg
# or
npm install victory-native
```

#### Step 2: Create Chart Components
**File:** `src/components/dashboard/StatsChart.tsx`

```typescript
import { LineChart } from 'react-native-chart-kit';
// Implementation for case trends, spending trends, etc.
```

#### Step 3: Add to Dashboard
- Case status trends (line chart)
- Spending over time (area chart)
- Treatment type breakdown (pie chart)
- Monthly activity (bar chart)

**Estimated Effort:** 3-4 days  
**Dependencies:** Chart library, backend analytics aggregation

---

### 5. Customizable Dashboard Widgets ⚠️ LOW PRIORITY

**Current Status:**
- ❌ No widget customization
- ❌ Fixed widget order

**Implementation Plan:**

#### Step 1: Create Widget Management System
- Store widget preferences in AsyncStorage
- Allow drag-and-drop reordering
- Allow hiding/showing widgets

#### Step 2: Implement Drag-and-Drop
```bash
npm install react-native-draggable-flatlist
```

**Estimated Effort:** 1 week  
**Priority:** Low - Nice to have feature

---

### 6. Case Manager and Hospital Widgets ⚠️ MEDIUM PRIORITY

**Current Status:**
- ✅ Widget components exist (`CaseManagerWidget`, `HospitalWidget`)
- ✅ Backend case detail API includes hospital and doctor info
- ❌ Not integrated with dashboard

**Implementation Plan:**

#### Step 1: Update Dashboard Service
**File:** `src/services/api/dashboard.ts`

Add method to get case detail for most recent case:
```typescript
getRecentCaseDetail: async (caseId: string) => {
  const response = await apiClient.get(`/api/patient/cases/${caseId}`);
  return response.data;
}
```

#### Step 2: Fetch Case Detail in Dashboard
**File:** `src/app/(tabs)/journey/index.tsx`

```typescript
// Fetch case detail for most recent case
const { data: caseDetail } = useQuery({
  queryKey: ['patient-case-detail', dashboardData?.recentCases?.[0]?.id],
  queryFn: () => casesService.getById(dashboardData.recentCases[0].id),
  enabled: !!dashboardData?.recentCases?.[0]?.id,
});

// Extract case manager and hospital info
const caseManager = caseDetail?.case?.assignedTo;
const hospital = caseDetail?.case?.hospitalAssignments?.[0]?.hospital;
```

#### Step 3: Render Widgets
```typescript
{caseManager && (
  <CaseManagerWidget
    name={caseManager.name}
    role={caseManager.role}
    phone={caseManager.phone}
    email={caseManager.email}
  />
)}

{hospital && (
  <HospitalWidget
    hospitalName={hospital.name}
    location={hospital.city}
    doctorName={caseDetail?.case?.caseAssignments?.[0]?.doctor?.name}
    specialty={caseDetail?.case?.caseAssignments?.[0]?.doctor?.specialization}
    rating={hospital.rating}
  />
)}
```

**Estimated Effort:** 1 day  
**Dependencies:** Case detail API (already exists)

---

## Implementation Priority

### Phase 1: Quick Wins (1-2 days)
1. ✅ **Case Manager & Hospital Widgets** - Easy integration
2. ✅ **Background Polling** - Simple React Query config
3. ✅ **Activate Analytics Screen** - Just move file

### Phase 2: Real-time Features (3-5 days)
4. ✅ **Socket.io Integration** - Requires backend coordination
5. ✅ **Real-time Event Handling** - Socket listeners

### Phase 3: Advanced Features (1-2 weeks)
6. ✅ **Charts & Visualizations** - Requires library and design
7. ✅ **Customizable Widgets** - Complex feature

---

## Technical Requirements

### Dependencies Needed

```json
{
  "socket.io-client": "^4.8.1", // ✅ Already installed
  "react-native-chart-kit": "^6.12.0", // ⚠️ Need to install
  "react-native-svg": "^15.12.1", // ✅ Already installed
  "react-native-draggable-flatlist": "^4.0.0" // ⚠️ Need to install (for Phase 3)
}
```

### Backend Requirements

1. **Socket.io Server** - Must be running on port 3002
2. **Real-time Events** - Backend must emit:
   - `case:updated`
   - `quote:created`
   - `message:new`
   - `notification:new`
   - `appointment:updated`
3. **Analytics Endpoint** - `/api/patient/analytics` must return chart data
4. **Case Detail Endpoint** - Must include hospital and case manager info

---

## Testing Checklist

- [ ] Socket.io connects successfully
- [ ] Real-time updates refresh dashboard
- [ ] Background polling works when app is active
- [ ] Analytics screen displays correctly
- [ ] Charts render without errors
- [ ] Case manager widget shows correct data
- [ ] Hospital widget shows correct data
- [ ] Widget customization persists
- [ ] Performance is acceptable with real-time updates

---

## Estimated Timeline

| Feature | Effort | Priority | Status |
|---------|--------|----------|--------|
| Case Manager & Hospital Widgets | 1 day | High | ⏳ Pending |
| Background Polling | 0.5 day | Medium | ⏳ Pending |
| Activate Analytics | 0.5 day | Medium | ⏳ Pending |
| Socket.io Integration | 2 days | High | ⏳ Pending |
| Charts & Visualizations | 3-4 days | Medium | ⏳ Pending |
| Customizable Widgets | 1 week | Low | ⏳ Pending |
| **Total** | **~2 weeks** | - | - |

---

## Next Steps

1. **Immediate (This Week):**
   - Implement Case Manager & Hospital Widgets
   - Add background polling
   - Activate analytics screen

2. **Short-term (Next Week):**
   - Set up Socket.io connection
   - Implement real-time event listeners
   - Test real-time updates

3. **Medium-term (2-3 Weeks):**
   - Add charts and visualizations
   - Design analytics dashboard
   - Implement widget customization

---

**Document Owner:** Development Team  
**Last Updated:** January 2025
