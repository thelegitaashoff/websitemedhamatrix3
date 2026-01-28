# API Integration Flow Diagrams

## 1. Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     LOGIN FLOW                                  │
└─────────────────────────────────────────────────────────────────┘

User clicks Login Button
         ↓
┌─────────────────────────────────────┐
│   LoginForm.tsx                     │
│   - Input email & password          │
│   - Click "Sign In"                 │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────┐
│   authAPI.login(email, password)                    │
│   POST /auth/api/auth/api/token/                    │
│   {                                                 │
│     "email": "user@example.com",                   │
│     "password": "password123"                       │
│   }                                                 │
└─────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────┐
│   Server Response:                                  │
│   {                                                 │
│     "access": "token_string",                      │
│     "refresh": "refresh_token",                    │
│     "user": { ... }                                │
│   }                                                 │
└─────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│   setToken(access, refresh)         │
│   localStorage.setItem(              │
│     'authToken',                    │
│     'refreshToken'                  │
│   )                                 │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│   navigate('/dashboard')            │
│   Redirect to Dashboard             │
└─────────────────────────────────────┘
```

---

## 2. Appointment Accept Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                   ACCEPT APPOINTMENT FLOW                        │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│   AppointmentsSection.tsx                               │
│   - Pending Requests Tab                                │
│   - Shows pending appointments from slots-data/ API     │
│   - User clicks "Accept" button                         │
└─────────────────────────────────────────────────────────┘
         ↓
┌──────────────────────────────────────────────────────────────┐
│   handleAcceptRequest(requestId, requestData)               │
│   counsellingAPI.acceptSlot(requestId, {                    │
│     title,                                                   │
│     student_name,                                           │
│     student_email,                                          │
│     appointment_date,                                       │
│     duration_minutes                                        │
│   })                                                        │
└──────────────────────────────────────────────────────────────┘
         ↓
┌──────────────────────────────────────────────────────────────┐
│   POST /counselling/api/counselling/slots-data/              │
│   Headers: Authorization: Token <authToken>                  │
│   Body: {                                                     │
│     "id": "slot_id",                                        │
│     "status": "confirmed",                                  │
│     "title": "Appointment",                                 │
│     ...                                                      │
│   }                                                          │
└──────────────────────────────────────────────────────────────┘
         ↓
┌──────────────────────────────────────────────────────────────┐
│   Server Response:                                            │
│   {                                                           │
│     "id": "appointment_id",                                 │
│     "status": "confirmed",                                  │
│     ...                                                      │
│   }                                                          │
└──────────────────────────────────────────────────────────────┘
         ↓
┌──────────────────────────────────────┐
│   Update UI:                         │
│   1. Remove from pending list       │
│   2. Add to appointments list       │
│   3. Show success toast             │
└──────────────────────────────────────┘
```

---

## 3. Profile Loading & Update Flow

```
┌──────────────────────────────────────────────────────────────┐
│              PROFILE LOAD & UPDATE FLOW                      │
└──────────────────────────────────────────────────────────────┘

SettingsSection.tsx mounts
         ↓
useEffect runs
         ↓
┌────────────────────────────────────────────────────────┐
│   authAPI.getUserProfile()                             │
│   GET /auth/api/auth/userProfile/                      │
│   Headers: Authorization: Token <authToken>            │
└────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────┐
│   Server Response:                                     │
│   {                                                    │
│     "id": "user_id",                                  │
│     "name": "Dr. Sarah Wilson",                       │
│     "email": "sarah@example.com",                     │
│     "phone": "+1 (555) 123-4567",                     │
│     "specialization": "Academic Counseling",          │
│     "bio": "..."                                      │
│   }                                                    │
└────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────┐
│   setProfile(data)                 │
│   Display profile form with data   │
└────────────────────────────────────┘
         ↓
User edits fields
         ↓
User clicks "Update Profile"
         ↓
┌────────────────────────────────────────────────────────┐
│   authAPI.updateProfile({                              │
│     name,                                              │
│     email,                                             │
│     phone,                                             │
│     specialization,                                    │
│     bio                                                │
│   })                                                   │
│   PUT /auth/api/auth/userProfile/                      │
│   Headers: Authorization: Token <authToken>            │
└────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────┐
│   Server Response:                                     │
│   { ...updated profile data... }                       │
└────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────┐
│   Show success toast                │
│   Update local profile state        │
│   Save as initialProfile for reset  │
└────────────────────────────────────┘
```

---

## 4. Token Flow (All Requests)

```
┌────────────────────────────────────────────────────────────┐
│            TOKEN INCLUSION IN ALL API CALLS               │
└────────────────────────────────────────────────────────────┘

Any API Call (Get, Post, Put, etc.)
         ↓
┌────────────────────────────────────────────────────────────┐
│   getAuthHeader()                                          │
│   Check localStorage for authToken                        │
│   {                                                        │
│     'Content-Type': 'application/json',                   │
│     'Authorization': 'Token <authToken>'                  │
│   }                                                        │
└────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────┐
│   Fetch Request                                            │
│   Headers: {                                               │
│     'Content-Type': 'application/json',                   │
│     'Authorization': 'Token abc123def456...'              │
│   }                                                        │
└────────────────────────────────────────────────────────────┘
         ↓
Server validates token
         ↓
    ┌─────────────────────┐
    │                     │
    ↓ (Valid)             ↓ (Invalid/Expired)
Process request       Return 401 Unauthorized
         ↓                    ↓
Return response        Handle error in try-catch
         ↓                    ↓
Parse & return      Show error toast to user
     data
```

---

## 5. Complete Data Flow Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      MedhaMatrix                             │
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │              Frontend (React)                           ││
│  │                                                         ││
│  │  ┌──────────────┐      ┌──────────────────────────┐    ││
│  │  │ LoginForm    │      │ Dashboard                │    ││
│  │  │              │      │ ├─ Appointments         │    ││
│  │  │ Email        │──→   │ │ ├─ Pending Requests   │    ││
│  │  │ Password     │      │ │ ├─ Accept/Decline     │    ││
│  │  │              │      │ │ └─ Calendar Slots     │    ││
│  │  └──────────────┘      │ ├─ Settings             │    ││
│  │                         │ │ └─ User Profile       │    ││
│  │                         │ └─ Logout               │    ││
│  │                         └──────────────────────────┘    ││
│  │                                 ↓                       ││
│  │                         ┌──────────────────┐            ││
│  │                         │  API Service     │            ││
│  │                         │  (api.ts)        │            ││
│  │                         │                  │            ││
│  │                         │ authAPI          │            ││
│  │                         │ counsellingAPI   │            ││
│  │                         └──────────────────┘            ││
│  └──────────────────────────────────────────────────────────┘
│                            ↓
│  ┌──────────────────────────────────────────────────────────┐
│  │ Backend APIs (https://medhamatrix.com)                  │
│  │                                                          │
│  │ ┌──────────────────┐    ┌──────────────────────────┐   │
│  │ │ Auth Service     │    │ Counselling Service      │   │
│  │ │                  │    │                          │   │
│  │ │ /api/token/      │    │ /slots-data/             │   │
│  │ │ /userProfile/    │    │ /calen-data/             │   │
│  │ └──────────────────┘    └──────────────────────────┘   │
│  │         ↓                            ↓                  │
│  │    Database              Database                      │
│  │    (Users)               (Appointments)                │
│  └──────────────────────────────────────────────────────────┘
└──────────────────────────────────────────────────────────────┘
```

---

## 6. Error Handling Flow

```
┌────────────────────────────────────────────────────┐
│         ERROR HANDLING FLOW                        │
└────────────────────────────────────────────────────┘

API Call
         ↓
    ┌────────────────────────┐
    │ Response OK?           │
    └────────────────────────┘
         ↙          ↖
        NO          YES
         ↓           ↓
    Error         Success
         ↓           ↓
   ┌──────────┐  ┌─────────────┐
   │ Try-Catch│  │ Parse JSON  │
   │ catches  │  │             │
   │ error    │  │ Return data │
   └──────────┘  └─────────────┘
         ↓
   ┌──────────────────────────┐
   │ Create error message:    │
   │ - Network error?         │
   │ - API error?             │
   │ - Parse error?           │
   └──────────────────────────┘
         ↓
   ┌──────────────────────────┐
   │ Show toast:              │
   │ toast({                  │
   │   title: "Error",        │
   │   description: message,  │
   │   variant: "destructive" │
   │ })                       │
   └──────────────────────────┘
         ↓
   ┌──────────────────────────┐
   │ Console.error(message)   │
   │ For debugging            │
   └──────────────────────────┘
```

---

## Key Points

✅ **Token Management:** Automatically handled by `getAuthHeader()`  
✅ **Error Handling:** Try-catch with user-friendly toast messages  
✅ **Type Safety:** Full TypeScript support with interfaces  
✅ **Component Integration:** Clean, separated concerns  
✅ **API Centralization:** All calls in one service file  

---

## Testing the Flows

1. **Test Login Flow:**
   - Open Network tab in DevTools
   - Login
   - Check POST request to `/auth/api/auth/api/token/`
   - Verify token in localStorage

2. **Test Appointment Flow:**
   - Go to Appointments → Pending Requests
   - Click Accept
   - Check POST request to `/counselling/api/counselling/slots-data/`
   - Verify appointment moved to available list

3. **Test Profile Flow:**
   - Go to Settings → Profile
   - Wait for profile data to load
   - Edit a field
   - Click Update
   - Check PUT request in Network tab
