/**
 * API Service for MedhaMatrix
 * Handles all API calls with authentication
 */

const API_BASE_URL = 'https://medhamatrix.com';

// Types
export interface LoginResponse {
  access?: string;
  token?: string;
  refresh?: string;
  user?: any;
}

export interface UserProfile {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  specialization?: string;
  bio?: string;
  profile_picture?: string;
  [key: string]: any;
}

export interface SlotsData {
  id?: string;
  date?: string;
  time?: string;
  duration?: number;
  student_name?: string;
  student_email?: string;
  status?: string;
  [key: string]: any;
}

export interface Appointment {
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

// Helper to get authorization header
const getAuthHeader = (): HeadersInit => {
  const token = localStorage.getItem('authToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    // If token already includes a scheme, send as-is; otherwise use Bearer
    if (token.startsWith('Bearer ') || token.startsWith('Token ')) {
      headers['Authorization'] = token;
    } else {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

// Auth API Calls
export const authAPI = {
  /**
   * Login with email and password
   */
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/api/auth/api/token/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Login failed: ${response.status} ${error}`);
    }

    return response.json();
  },

  /**
   * Get current user profile
   */
  getUserProfile: async (): Promise<UserProfile> => {
    const response = await fetch(`${API_BASE_URL}/auth/api/auth/userProfile/`, {
      method: 'GET',
      headers: getAuthHeader(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch profile: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Update user profile
   */
  updateProfile: async (profileData: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await fetch(`${API_BASE_URL}/auth/api/auth/userProfile/`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update profile: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Logout and clear token
   */
  logout: (): void => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
  },
};

// Helper: fetch with auth and retry on 401 using alternate scheme
const fetchWithAuth = async (input: RequestInfo, init: RequestInit = {}) => {
  const tryRequest = async (headers: HeadersInit) => {
    const res = await fetch(typeof input === 'string' ? input : input, {
      ...init,
      headers,
    });
    return res;
  };

  const headersBase: HeadersInit = {
    ...getAuthHeader(),
    ...(init.headers || {}),
  };

  let response = await tryRequest(headersBase);

  if (response.status === 401) {
    // Try alternate auth scheme if we have a raw token
    const rawToken = localStorage.getItem('authToken');
    if (rawToken) {
      const normalized = rawToken.replace(/^Bearer\s+/i, '').replace(/^Token\s+/i, '');
      // try Token <token>
      const altHeaders: HeadersInit = {
        ...headersBase,
        Authorization: `Token ${normalized}`,
      };
      response = await tryRequest(altHeaders);
      if (response.status === 401) {
        // try Bearer <token>
        const alt2: HeadersInit = {
          ...headersBase,
          Authorization: `Bearer ${normalized}`,
        };
        response = await tryRequest(alt2);
      }
    }
  }

  return response;
};

// Counselling API Calls
export const counsellingAPI = {
  /**
   * Get pending appointment slots
   */
  getSlotsData: async (): Promise<SlotsData[]> => {
    const response = await fetchWithAuth(`${API_BASE_URL}/counselling/api/counselling/slots-data/`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch slots: ${response.status}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [data];
  },

  /**
   * Accept an appointment slot
   */
  acceptSlot: async (slotId: string, appointmentData?: Partial<Appointment>): Promise<Appointment> => {
    const response = await fetchWithAuth(`${API_BASE_URL}/counselling/api/counselling/slots-data/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: slotId,
        status: 'APPROVED',
        ...appointmentData,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to accept slot: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Reject/decline an appointment slot
   */
  rejectSlot: async (slotId: string): Promise<void> => {
    const response = await fetchWithAuth(`${API_BASE_URL}/counselling/api/counselling/slots-data/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: slotId,
        status: 'CANCELLED',
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to reject slot: ${response.status}`);
    }
  },

  /**
   * Get calendar data
   */
  getCalendarData: async (): Promise<any[]> => {
    const response = await fetchWithAuth(`${API_BASE_URL}/counselling/api/counselling/calen-data/`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch calendar data: ${response.status}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [data];
  },
};

// Utility function to check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('authToken');
};

// Utility function to get stored token
export const getToken = (): string | null => {
  return localStorage.getItem('authToken');
};

// Utility function to set token
export const setToken = (token: string, refreshToken?: string): void => {
  localStorage.setItem('authToken', token);
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }
};
