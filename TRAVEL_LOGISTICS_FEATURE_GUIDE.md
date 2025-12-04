# 🛫 Travel & Logistics Management - Feature Guide

**Location:** `/admin/travel`  
**Status:** ✅ Fully Functional  
**Purpose:** Manage all patient travel arrangements, bookings, and logistics

---

## 📋 OVERVIEW

The Travel & Logistics Management feature in Super Admin provides **end-to-end travel coordination** for medical tourism patients, managing everything from visa processing to airport pickups.

---

## 🎯 KEY FEATURES

### 1. **Centralized Travel Dashboard**
View and manage all travel plans across all cases in one place:
- Platform-wide travel oversight
- Quick status checks
- Filter by status (All, Pending, In Progress)
- Search by patient name, email, treatment, case ID, or destination

### 2. **Four Main Travel Components**

#### ✈️ **Visa Management**
- **Status Tracking:** Pending → In Progress → Approved
- **Visa Checklist:** Track required documents
- **Notes:** Special visa requirements or issues
- **Application Tracking:** Monitor visa application progress

#### 🛫 **Flight Coordination**
- **Status:** Not Booked → Requested → Booked
- **Flight Details:** Store flight numbers, times, airlines
- **Arrival & Departure:** Track both legs of journey
- **Flight Booking:** Manage booking confirmations

#### 🏨 **Hotel Accommodation**
- **Status:** Not Booked → Requested → Booked
- **Hotel Details:** Name, address, contact info
- **Check-in/Check-out Dates**
- **Booking Confirmations**
- **Distance from Hospital**
- **Star Rating & Price**

#### 🚗 **Airport Pickup**
- **Status:** Not Scheduled → Scheduled → Completed
- **Driver Information:** Name, contact
- **Vehicle Details:** Type, number
- **Pickup Notes:** Special instructions

---

## 🗂️ DATABASE MODELS

### **Primary Model: TravelCoordination**

```typescript
{
  id: string
  caseId: string
  hospitalId: string
  
  // Flight Details
  arrivalDate: DateTime
  arrivalFlightNo: string
  arrivalAirport: string
  arrivalTime: string
  departureDate: DateTime
  departureFlightNo: string
  departureTime: string
  
  // Airport Pickup
  pickupRequired: boolean
  pickupArranged: boolean
  pickupDriver: string
  pickupVehicle: string
  pickupNotes: string
  
  // Accommodation
  hotelName: string
  hotelAddress: string
  hotelPhone: string
  hotelCheckIn: DateTime
  hotelCheckOut: DateTime
  hotelConfirmation: string
  hotelDistance: float (km)
  hotelRating: float (stars)
  hotelPricePerNight: float
  
  // Visa
  visaRequired: boolean
  visaType: string
  visaStatus: string
  visaApplicationDate: DateTime
  visaApprovalDate: DateTime
  visaNotes: string
  
  // Additional
  localTransport: string
  localGuide: string
  emergencyContacts: JSON
  insuranceDetails: string
  specialRequirements: string
  status: string
  notes: string
}
```

### **Supporting Model: TravelPlan** (Older model)

```typescript
{
  id: string
  caseId: string
  visaStatus: string
  flightStatus: string
  hotelStatus: string
  airportPickupStatus: string
  travelDocuments: JSON
  itinerary: JSON
  emergencyContacts: JSON
  insuranceOptions: JSON
  localGuideInfo: JSON
  currencyPreference: string
}
```

### **Hotel Recommendations: RecommendedHotel**

```typescript
{
  id: string
  hospitalId: string
  name: string
  address: string
  phone: string
  email: string
  website: string
  distanceFromHospital: float (km)
  starRating: float (1-5)
  guestRating: float (1-10)
  reviewCount: int
  priceRange: string
  amenities: JSON
  images: JSON
  isActive: boolean
  displayOrder: int
}
```

---

## 🔄 WORKFLOW

### **Step 1: Case Creation**
When a new case is created, a travel plan can be initiated.

### **Step 2: Travel Planning**
Super Admin views all travel needs:
```
GET /api/admin/travel
```
Returns all travel plans with:
- Patient information
- Case details
- Current status of all 4 components
- Recent travel requests

### **Step 3: Status Management**
Each component has its own status pipeline:

**Visa:** PENDING → IN_PROGRESS → APPROVED  
**Flight:** NOT_BOOKED → REQUESTED → BOOKED  
**Hotel:** NOT_BOOKED → REQUESTED → BOOKED  
**Pickup:** NOT_SCHEDULED → SCHEDULED → COMPLETED

### **Step 4: Detail Management**
Click "Manage Travel" to access detailed coordination page:
```
/admin/travel/[caseId]
```

Allows you to:
- Update flight details
- Book hotels
- Arrange airport pickup
- Manage visa process
- Add travel documents
- Set up local guides
- Handle insurance

### **Step 5: Request Tracking**
Monitor travel-related requests:
- Special accommodation requests
- Dietary requirements
- Accessibility needs
- Companion travel
- Extended stay requests

---

## 📊 DASHBOARD FEATURES

### **Main Travel Page** (`/admin/travel`)

**What You See:**
- List of all travel plans
- Patient names and contact info
- Treatment type and destination
- 4-status grid showing:
  - Visa status with icon
  - Flight status with icon
  - Hotel status with icon
  - Airport pickup status with icon
- Recent travel requests (last 3)
- "Manage Travel" button for each case

**Filters:**
- All travel plans
- Pending requests only
- In progress only

**Search:**
- By patient name
- By email
- By treatment type
- By destination city
- By case ID

---

## 🛠️ ADMIN CAPABILITIES

### **What Super Admin Can Do:**

#### 1. **View All Travel Plans**
- See every patient's travel arrangement
- Monitor status across all cases
- Identify pending actions

#### 2. **Manage Travel Requests**
```
GET /api/admin/travel/requests/[id]
```
- View specific requests
- Update request status
- Add fulfillment details

#### 3. **Coordinate with Hospitals**
Platform-wide coordination:
```
GET /api/admin/travel/coordination
```
- Filter by hospital
- Filter by status
- View recommended hotels by hospital
- Track arrival/departure dates

#### 4. **Hotel Recommendations**
Manage hotel partnerships:
- Add recommended hotels near hospitals
- Set display order
- Track distance from hospital
- Manage pricing information
- Add amenities and photos
- Set active/inactive status

---

## 📱 API ENDPOINTS

### **Main Endpoints:**

**1. Get All Travel Plans**
```
GET /api/admin/travel
Query params: ?status=OPEN (optional)
Returns: List of all travel plans with case and patient info
```

**2. Get Travel Coordination**
```
GET /api/admin/travel/coordination
Query params: ?hospitalId=xxx&status=xxx
Returns: Detailed travel coordination data + recommended hotels
```

**3. Get Case-Specific Travel**
```
GET /api/admin/travel/[caseId]
Returns: Complete travel details for one case
```

**4. Update Travel Request**
```
POST /api/admin/travel/requests/[id]
Body: { status, fulfillmentDetails }
Returns: Updated request
```

---

## 💼 USE CASES

### **Scenario 1: New Patient Arriving**
1. Super Admin views travel dashboard
2. Sees patient with pending visa
3. Clicks "Manage Travel"
4. Updates visa status to "In Progress"
5. Arranges flight booking
6. Books recommended hotel
7. Schedules airport pickup
8. Updates all statuses

### **Scenario 2: Travel Request**
1. Patient submits special request (dietary, accessibility)
2. Request appears in travel plan
3. Super Admin reviews request
4. Updates status and adds notes
5. Fulfills request
6. Marks as resolved

### **Scenario 3: Hotel Partnership**
1. Hospital partners with nearby hotel
2. Super Admin adds hotel to RecommendedHotel
3. Sets distance, rating, amenities
4. Makes active for bookings
5. Patients see hotel in recommendations

---

## 📊 DATA STRUCTURE

### **Travel Plan Hierarchy:**

```
TravelCoordination (Main)
├── Case
│   ├── Patient Info
│   ├── Treatment Details
│   └── Assigned Staff
├── Hospital
├── Flight Details
│   ├── Arrival (date, flight#, airport, time)
│   └── Departure (date, flight#, time)
├── Accommodation
│   ├── Hotel Info (name, address, phone)
│   ├── Dates (check-in, check-out)
│   ├── Booking (confirmation, price)
│   └── Location (distance, rating)
├── Airport Pickup
│   ├── Required (yes/no)
│   ├── Arranged (yes/no)
│   ├── Driver Info
│   └── Vehicle Details
├── Visa
│   ├── Required (yes/no)
│   ├── Type
│   ├── Status
│   ├── Application Date
│   └── Approval Date
└── Additional
    ├── Local Transport
    ├── Local Guide
    ├── Emergency Contacts
    ├── Insurance
    └── Special Requirements
```

---

## 🎯 STATUS TRACKING

### **Visual Status Indicators:**

**Color Coding:**
- 🟡 **Yellow** - Pending/Requested/Waiting
- 🔵 **Blue** - In Progress/Scheduled
- 🟢 **Green** - Approved/Booked/Completed
- ⚪ **Gray** - Not Started/Not Required

**Status Icons:**
- ✈️ Plane - Flights & Visa
- 📍 Map Pin - Hotels & Pickup
- 📅 Calendar - Dates & Schedules
- ⚠️ Alert - Pending Actions
- ✅ Check - Completed Items

---

## 🔔 KEY WORKFLOWS

### **Complete Travel Setup:**

1. **Visa Processing** (if required)
   - Check visa requirements
   - Provide document checklist
   - Track application
   - Monitor approval

2. **Flight Booking**
   - Get patient dates
   - Search flights
   - Book tickets
   - Store confirmation
   - Update arrival/departure info

3. **Hotel Reservation**
   - Show recommended hotels
   - Patient selects preference
   - Make booking
   - Confirm reservation
   - Store confirmation number

4. **Airport Pickup**
   - Determine if needed
   - Arrange driver
   - Share driver contact with patient
   - Track pickup completion

5. **Additional Services**
   - Local guide (if requested)
   - Insurance coordination
   - Emergency contact setup
   - Currency exchange info

---

## 📈 REPORTING & ANALYTICS

### **Available Data:**

**From `/api/admin/travel/coordination`:**
```json
{
  "stats": {
    "total": 150,
    "planning": 20,
    "confirmed": 80,
    "inTransit": 30,
    "arrived": 20,
    "visaPending": 10,
    "flightBooked": 100,
    "hotelBooked": 95
  },
  "travelCoordinations": [...],
  "hotels": [...]
}
```

---

## 🎨 USER INTERFACE

### **Main Page Features:**

**Top Section:**
- Title: "Travel & Logistics Management"
- Subtitle: "Manage patient travel plans, bookings, and logistics"

**Filter Bar:**
- Search box (full-width)
- Three filter buttons (All, Pending, In Progress)

**Travel Plan Cards:**
Each card shows:
- Patient name and email
- Treatment type and destination
- 4-status grid (Visa, Flight, Hotel, Pickup)
- Recent requests (up to 3)
- "Manage Travel" button
- "View Case" link

**Status Grid:**
Visual display of all 4 components with:
- Icon for each type
- Current status with color coding
- Clean, organized layout

---

## 🔗 INTEGRATION POINTS

### **Connected Features:**

**Cases:**
- Each case can have one travel plan
- Travel details accessible from case view

**Hospitals:**
- Hotels linked to specific hospitals
- Distance calculations from hospital

**Patients:**
- Travel preferences stored
- Emergency contacts tracked

**Documents:**
- Travel documents stored
- Visa documents tracked

**Notifications:**
- Alerts for pending travel tasks
- Reminders for booking deadlines

---

## 🚀 BENEFITS

### **For Super Admin:**
- ✅ Complete visibility of all travel arrangements
- ✅ Platform-wide coordination
- ✅ Track pending actions
- ✅ Monitor booking status
- ✅ Ensure smooth patient experience

### **For Patients:**
- ✅ Seamless travel experience
- ✅ All arrangements coordinated
- ✅ Clear communication
- ✅ Emergency support ready

### **For Hospitals:**
- ✅ Know patient arrival details
- ✅ Coordinate pickup services
- ✅ Recommend trusted hotels
- ✅ Better patient experience

---

## 📊 EXAMPLE USE CASE

### **Complete Patient Journey:**

**Day 1:** Patient books treatment
- ✅ Case created
- ✅ Travel plan initialized

**Week 1:** Visa processing
- ✅ Admin updates visa status to "In Progress"
- ✅ Provides visa checklist
- ✅ Tracks application

**Week 2:** Flight booking
- ✅ Patient provides preferred dates
- ✅ Admin books flights
- ✅ Updates arrival details: Oct 15, 10:30 AM, DEL Airport, AI 191
- ✅ Stores confirmation number

**Week 3:** Hotel reservation
- ✅ Admin shows 3 recommended hotels
- ✅ Patient selects Hotel Meridian (2km from hospital, 4.5★, $120/night)
- ✅ Admin books hotel
- ✅ Updates: Check-in Oct 15, Check-out Oct 20, Conf# HTL12345

**Week 4:** Airport pickup
- ✅ Admin arranges pickup
- ✅ Assigns driver: Mr. Sharma, +91-9876543210
- ✅ Vehicle: White Toyota Innova, DL-01-AB-1234
- ✅ Shares details with patient

**Day of Arrival:**
- ✅ Driver picks up patient
- ✅ Admin marks pickup as "Completed"
- ✅ Patient checks into hotel
- ✅ Ready for treatment next day

---

## 🔐 SECURITY & PERMISSIONS

**Access Control:**
- Only SUPER_ADMIN and STAFF roles
- Hospital users cannot access other hospital's travel data
- Patients see only their own travel info

**Data Protection:**
- Sensitive info (visa details, passport numbers)
- Secure storage
- Audit trail of changes

---

## 📱 RESPONSIVE DESIGN

The travel page works on:
- ✅ Desktop - Full grid layout
- ✅ Tablet - 2-column status grid
- ✅ Mobile - Single column, stacked

---

## 🎯 QUICK ACTIONS

From the travel dashboard, Super Admin can:

1. **Quick View** - See all statuses at a glance
2. **Search** - Find specific patient's travel
3. **Filter** - Focus on pending/in-progress only
4. **Navigate to Case** - Jump to full case details
5. **Manage Travel** - Access detailed travel coordination
6. **Track Requests** - See and respond to special requests

---

## 💡 TIPS FOR SUPER ADMIN

### **Best Practices:**

1. **Update Regularly**
   - Keep status current
   - Update as soon as bookings confirmed
   - Add notes for special situations

2. **Monitor Pending**
   - Check "Pending" filter daily
   - Respond to requests promptly
   - Ensure visa applications processed

3. **Coordinate with Hospitals**
   - Keep hospitals informed of arrivals
   - Share patient arrival details
   - Coordinate pickup timing

4. **Recommended Hotels**
   - Keep hotel list updated
   - Verify prices regularly
   - Check hotel availability
   - Maintain good relationships

5. **Emergency Preparedness**
   - Always have emergency contacts
   - Store insurance details
   - Keep local guide info handy

---

## 🔗 RELATED FEATURES

**Travel integrates with:**
- **Cases** - Each case has travel plan
- **Documents** - Travel docs stored
- **Notifications** - Travel alerts sent
- **Calendar** - Arrival/departure dates
- **Communication** - Travel updates sent

---

## 📊 STATISTICS PROVIDED

The coordination API provides:
- Total travel plans
- Status breakdown (Planning, Confirmed, In Transit, Arrived)
- Visa status counts
- Flight booking counts
- Hotel booking counts

---

## 🎊 SUMMARY

The Travel & Logistics Management feature provides **complete travel coordination** for medical tourism patients, ensuring:

✅ **Smooth Travel Experience** - All arrangements coordinated  
✅ **Visa Support** - Application tracking and assistance  
✅ **Flight Management** - Booking and tracking  
✅ **Accommodation** - Hotel recommendations and bookings  
✅ **Airport Pickup** - Driver coordination  
✅ **Emergency Support** - Contacts and insurance ready  
✅ **Local Assistance** - Guide and transport info  

**The feature transforms complex travel logistics into a streamlined, manageable process!** 🛫✨

---

**Page:** `/admin/travel`  
**API:** `/api/admin/travel/*`  
**Models:** TravelPlan, TravelCoordination, RecommendedHotel  
**Status:** ✅ Fully Functional  

---

*This comprehensive travel management system ensures patients have a seamless journey from their home to treatment and back!*

