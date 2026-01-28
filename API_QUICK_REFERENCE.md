# API Integration Quick Reference

## API Service Location
**File:** [src/lib/api.ts](src/lib/api.ts)

---

## Available Functions

### Authentication API

```typescript
// Login with email and password
authAPI.login(email: string, password: string): Promise<LoginResponse>

// Get current user profile
authAPI.getUserProfile(): Promise<UserProfile>

// Update user profile
authAPI.updateProfile(profileData: Partial<UserProfile>): Promise<UserProfile>

// Logout and clear tokens
authAPI.logout(): void
```

### Counselling API

```typescript
// Get pending appointment slots
counsellingAPI.getSlotsData(): Promise<SlotsData[]>

// Accept an appointment slot
counsellingAPI.acceptSlot(slotId: string, appointmentData?: Partial<Appointment>): Promise<Appointment>

// Reject/decline an appointment slot
counsellingAPI.rejectSlot(slotId: string): Promise<void>

// Get calendar data
counsellingAPI.getCalendarData(): Promise<any[]>
```

### Utility Functions

```typescript
// Check if user is authenticated
isAuthenticated(): boolean

// Get stored token
getToken(): string | null

// Set token(s)
setToken(token: string, refreshToken?: string): void
```

---

## Type Definitions

### LoginResponse
```typescript
{
  access?: string;
  token?: string;
  refresh?: string;
  user?: any;
}
```

### UserProfile
```typescript
{
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  specialization?: string;
  bio?: string;
  profile_picture?: string;
  [key: string]: any;
}
```

### SlotsData
```typescript
{
  id?: string;
  date?: string;
  time?: string;
  duration?: number;
  student_name?: string;
  student_email?: string;
  status?: string;
  [key: string]: any;
}
```

### Appointment
```typescript
{
  id?: string;
  title?: string;
  student_name?: string;
  student_email?: string;
  appointment_date?: string;
  duration_minutes?: number;
  status?: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  [key: string]: any;
}
```

---

## Component Integration

### LoginForm
**File:** [src/components/LoginForm.tsx](src/components/LoginForm.tsx)
- Calls `authAPI.login()` on form submit
- Stores token using `setToken()`
- Redirects to dashboard on success

### AppointmentsSection
**File:** [src/components/dashboard/AppointmentsSection.tsx](src/components/dashboard/AppointmentsSection.tsx)
- Fetches pending requests: `counsellingAPI.getSlotsData()`
- Fetches calendar data: `counsellingAPI.getCalendarData()`
- Accept appointment: `counsellingAPI.acceptSlot()`
- Reject appointment: `counsellingAPI.rejectSlot()`

### SettingsSection
**File:** [src/components/dashboard/SettingsSection.tsx](src/components/dashboard/SettingsSection.tsx)
- Loads profile on mount: `authAPI.getUserProfile()`
- Updates profile: `authAPI.updateProfile()`

### Dashboard
**File:** [src/pages/Dashboard.tsx](src/pages/Dashboard.tsx)
- Logout handler: `authAPI.logout()`

---

## Common Patterns

### Fetching Data
```typescript
useEffect(() => {
  const loadData = async () => {
    try {
      const data = await counsellingAPI.getSlotsData();
      setData(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Error');
    }
  };
  loadData();
}, []);
```

### Posting Data
```typescript
const handleSubmit = async (formData) => {
  try {
    const result = await counsellingAPI.acceptSlot(id, formData);
    toast({ title: "Success", description: "Action completed" });
  } catch (error) {
    toast({ 
      title: "Error", 
      description: error.message,
      variant: "destructive" 
    });
  }
};
```

### Error Handling
```typescript
try {
  const result = await authAPI.getUserProfile();
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(message);
  toast({
    title: "Error",
    description: message,
    variant: "destructive"
  });
}
```

---

## API Endpoints Reference

| Function | Endpoint | Method |
|----------|----------|--------|
| Login | `/auth/api/auth/api/token/` | POST |
| Get Profile | `/auth/api/auth/userProfile/` | GET |
| Update Profile | `/auth/api/auth/userProfile/` | PUT |
| Get Slots | `/counselling/api/counselling/slots-data/` | GET |
| Accept/Reject Slot | `/counselling/api/counselling/slots-data/` | POST |
| Get Calendar | `/counselling/api/counselling/calen-data/` | GET |

---

## Development Tips

1. **Token in localStorage:** Check browser DevTools → Application → Local Storage for `authToken`

2. **API Requests:** Open Network tab in DevTools to see actual API calls and responses

3. **Console Logs:** API service logs important events to console for debugging

4. **Error Messages:** Use browser console (F12) to see detailed error information

5. **Testing Login:**
   ```javascript
   // In browser console:
   localStorage.getItem('authToken')  // Check stored token
   localStorage.removeItem('authToken')  // Clear token for testing
   ```

---

## Troubleshooting

### "Token not found" error
- Check if user is logged in
- Verify `authToken` exists in localStorage
- Check if token has expired

### "Failed to fetch" error
- Check internet connection
- Verify API URL is correct
- Check CORS settings on backend
- Check browser console for detailed error

### 401 Unauthorized
- Token may be expired or invalid
- Try logging in again
- Clear localStorage and re-authenticate

### Empty data returned
- Check API response format (might be wrapped in `{ data: [...] }`)
- Verify API endpoint is returning data
- Check browser Network tab for actual response

---

## Security Notes

✅ Token is stored in localStorage (accessible to XSS attacks)  
✅ All API calls include token in Authorization header  
✅ Sensitive operations are protected  
⚠️ Consider using httpOnly cookies for better security in production

---

## Version Info
- Created: January 28, 2026
- Last Updated: January 28, 2026
- API Service Version: 1.0
