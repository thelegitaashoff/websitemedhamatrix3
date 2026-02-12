# API Integration Summary

## Overview
I've successfully integrated the following APIs into your MedhaMatrix platform:

1. **Authentication API** - Login and profile management
2. **Counselling API** - Appointment slots and scheduling
3. **User Profile API** - User information management

## APIs Integrated

### 1. Login API
**Endpoint:** `https://medhamatrix.com/auth/api/auth/api/token/`  
**Method:** POST

**Implementation:**
- Located in [src/components/LoginForm.tsx](src/components/LoginForm.tsx)
- Uses `authAPI.login(email, password)` from [src/lib/api.ts](src/lib/api.ts)
- Stores access token in localStorage as `authToken`
- Stores refresh token in localStorage as `refreshToken` (if provided)
- Redirects to Dashboard on successful login

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access": "token_string",
  "refresh": "refresh_token_string",
  "user": {}
}
```

---

### 2. User Profile API
**Endpoint:** `https://medhamatrix.com/auth/api/auth/userProfile/`  
**Methods:** GET, PUT

**Implementation:**
- Located in [src/components/dashboard/SettingsSection.tsx](src/components/dashboard/SettingsSection.tsx)
- Uses `authAPI.getUserProfile()` to fetch profile on component mount
- Uses `authAPI.updateProfile(data)` to save changes
- All requests automatically include the Bearer token in Authorization header

**GET Response:**
```json
{
  "id": "user_id",
  "name": "Dr. Sarah Wilson",
  "email": "sarah.wilson@university.edu",
  "phone": "+1 (555) 123-4567",
  "specialization": "Academic Counseling",
  "bio": "Experienced counselor..."
}
```

**PUT Request Body:**
```json
{
  "name": "Updated Name",
  "phone": "+1 (555) 123-4567",
  "specialization": "New Specialization",
  "bio": "Updated bio text"
}
```

---

### 3. Counselling Slots API
**Endpoint:** `https://medhamatrix.com/counselling/api/counselling/slots-data/`  
**Methods:** GET, POST

**Implementation:**
- Located in [src/components/dashboard/AppointmentsSection.tsx](src/components/dashboard/AppointmentsSection.tsx)
- GET: Fetches pending appointment requests
- POST: Accept/Reject appointment slots

#### GET - Fetch Pending Requests
**Function:** `counsellingAPI.getSlotsData()`

**Response:**
```json
[
  {
    "id": "slot_id",
    "title": "Appointment Title",
    "student_name": "Student Name",
    "student_email": "student@email.com",
    "date": "2024-01-28",
    "time": "10:00",
    "duration": 60,
    "status": "pending",
    "description": "Appointment details",
    "notes": "Any notes"
  }
]
```

#### POST - Accept Appointment Slot
**Function:** `counsellingAPI.acceptSlot(slotId, appointmentData)`

**Request Body:**
```json
{
  "id": "slot_id",
  "status": "confirmed",
  "title": "Appointment Title",
  "student_name": "Student Name",
  "student_email": "student@email.com",
  "appointment_date": "2024-01-28T10:00:00Z",
  "duration_minutes": 60
}
```

#### POST - Reject Appointment Slot
**Function:** `counsellingAPI.rejectSlot(slotId)`

**Request Body:**
```json
{
  "id": "slot_id",
  "status": "cancelled"
}
```

---

### 4. Calendar Data API
**Endpoint:** `https://medhamatrix.com/counselling/api/counselling/calen-data/`  
**Method:** GET

**Implementation:**
- Located in [src/components/dashboard/AppointmentsSection.tsx](src/components/dashboard/AppointmentsSection.tsx)
- Uses `counsellingAPI.getCalendarData()` to fetch calendar data
- Displays available slots in calendar view

**Response:**
```json
[
  {
    "id": "calendar_id",
    "date": "2024-01-28",
    "title": "Available Slot",
    "start_time": "10:00",
    "end_time": "11:00",
    "is_booked": false,
    "status": "available"
  }
]
```

---

## File Changes

### New Files Created
- **[src/lib/api.ts](src/lib/api.ts)** - Centralized API service with all API calls and type definitions

### Files Modified

#### [src/components/LoginForm.tsx](src/components/LoginForm.tsx)
- Updated to use `authAPI.login()` from the new API service
- Properly handles both `access` and `token` response fields
- Stores refresh token if provided
- Added better error handling with user-friendly messages

#### [src/components/dashboard/AppointmentsSection.tsx](src/components/dashboard/AppointmentsSection.tsx)
- Added pending requests section that fetches from `slots-data/` API
- Integrated accept/decline functionality with POST calls
- Displays pending requests with student information
- Shows accepted appointments in "Available Appointments" section
- Loading and error states for better UX
- Accept/Decline buttons show loading state while processing

#### [src/components/dashboard/SettingsSection.tsx](src/components/dashboard/SettingsSection.tsx)
- Changed from mock data to live user profile from API
- Loads profile on component mount using `authAPI.getUserProfile()`
- Saves changes using `authAPI.updateProfile()`
- Added loading state while fetching profile
- Added updating state while saving changes
- Better error handling and user feedback

#### [src/pages/Dashboard.tsx](src/pages/Dashboard.tsx)
- Updated logout handler to call `authAPI.logout()`
- Properly clears authentication tokens
- Shows logout toast notification

---

## Authentication Flow

### Token Management
All APIs (except login) require authentication. The token is automatically included in all requests via the `getAuthHeader()` helper function:

```
Authorization: Bearer <access_token>
```

### Token Storage
- **authToken** - Stored in localStorage, used for all API calls
- **refreshToken** - Stored in localStorage (optional)

### Automatic Token Inclusion
The API service automatically adds the token to all requests:
```typescript
const getAuthHeader = (): HeadersInit => {
  const token = localStorage.getItem('authToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};
```

---

## Features Implemented

### 1. Login
✅ Email/password authentication  
✅ Token storage (access + refresh)  
✅ Automatic redirect to dashboard  
✅ Error handling and user feedback

### 2. Appointments Section
✅ View pending appointment requests  
✅ Accept/reject appointments via API call  
✅ See accepted appointments  
✅ View available calendar slots  
✅ Search and filter appointments  
✅ Loading and error states

### 3. Settings/Profile Section
✅ Auto-load user profile on mount  
✅ Edit profile information (name, email, phone, specialization, bio)  
✅ Save changes to API  
✅ Loading and updating states  
✅ Error handling and recovery

### 4. Logout
✅ Clear authentication tokens  
✅ Navigate to home page  
✅ User notification

---

## Error Handling

All API calls include proper error handling:
- Network errors
- API response errors (4xx, 5xx)
- Token validation
- User-friendly error messages in toast notifications

---

## Usage Examples

### Login
```typescript
import { authAPI, setToken } from '@/lib/api';

const data = await authAPI.login('email@example.com', 'password');
setToken(data.access, data.refresh);
```

### Get Pending Appointments
```typescript
import { counsellingAPI } from '@/lib/api';

const slots = await counsellingAPI.getSlotsData();
```

### Accept Appointment
```typescript
import { counsellingAPI } from '@/lib/api';

await counsellingAPI.acceptSlot('slot_id', {
  title: 'Appointment',
  student_name: 'John Doe',
  student_email: 'john@example.com',
  appointment_date: '2024-01-28T10:00:00Z',
  duration_minutes: 60
});
```

### Get User Profile
```typescript
import { authAPI } from '@/lib/api';

const profile = await authAPI.getUserProfile();
```

### Update Profile
```typescript
import { authAPI } from '@/lib/api';

await authAPI.updateProfile({
  name: 'New Name',
  phone: '+1 (555) 999-9999'
});
```

---

## Testing the Integration

1. **Login Flow:**
   - Navigate to home page
   - Click "Sign In"
   - Enter credentials
   - Token should be stored in localStorage
   - Should redirect to dashboard

2. **Appointments:**
   - Go to Dashboard → Appointments tab
   - Check "Pending Requests" to see appointments from API
   - Click Accept/Decline to test POST calls
   - Accepted appointments appear in "Today's Appointments"

3. **Profile:**
   - Go to Dashboard → Settings
   - Profile data should auto-load from API
   - Edit fields and click "Update Profile"
   - Changes should be saved to API

---

## Important Notes

⚠️ **Token Expiration:** The access token will expire. Implement token refresh logic using the refresh token if needed.

⚠️ **CORS:** Make sure your backend has proper CORS headers set to allow requests from your frontend domain.

⚠️ **Credentials:** All API calls use `https://medhamatrix.com` as the base URL.

✅ **Security:** All sensitive operations (login, profile updates) are protected with token-based authentication.

---

## Future Enhancements

- [ ] Implement token refresh using refresh token
- [ ] Add request interceptors for automatic token handling
- [ ] Implement logout on token expiration
- [ ] Add API call retry logic
- [ ] Cache user profile data
- [ ] Implement real-time updates for appointments
