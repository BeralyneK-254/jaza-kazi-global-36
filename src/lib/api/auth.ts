// Minimal Auth API client for freelancer-focused endpoints
// Uses native fetch; no env vars per project constraints

export const AUTH_BASE_URL = "https://rk-auth-service.devsinkenya.com";

// Shared types
export interface LocationDTO {
  city: string
  region: string
  country: string
  postal_code: string
}

export interface PortfolioEntryDTO {
  title: string
  description: string
  url: string
  created_at?: string // ISO string
}

export interface ExperienceDTO {
  id?: number
  user_id?: number
  title: string
  description: string
  start_date: string // ISO string
  end_date?: string // ISO string, optional if still_working is true
  organization: string
  organization_url?: string
  still_working: boolean
  years_experience: number
  created_at?: string // ISO string
  updated_at?: string // ISO string
}

export interface UserDTO {
  user_id: number
  full_name: string
  email: string
  is_email_verified: boolean
  msisdn: string
  is_msisdn_verified: boolean
  role: number
  sub_role: number
  account_status: number
  created_at?: string
  updated_at?: string
  location?: LocationDTO
  portfolio?: PortfolioEntryDTO[]
  skills?: string[]
  is_available?: boolean
  bio?: string
  job_preferences?: string[]
  is_profile_complete?: boolean
  company?: any
  skills_category?: string
  subskills_category?: string[]
  experiences?: ExperienceDTO[]
}

export interface LoginResponse {
  token: string
  user: UserDTO
  refresh_token: string
}

// Helpers
function authHeaders(token?: string) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const t = token || localStorage.getItem("authToken") || undefined;
  if (t) headers["Authorization"] = `Bearer ${t}`;
  return headers;
}

async function handle<ResponseT>(res: Response): Promise<ResponseT> {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = data?.message || data?.error || res.statusText;
    throw new Error(message);
  }
  return data as ResponseT;
}

// Fetch and map user profile from backend into our UserDTO shape
async function fetchMappedUser(user_id: number): Promise<UserDTO> {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/profile/${user_id}`, {
    headers: authHeaders(),
  });
  const data = await handle<any>(res);
  const raw = data?.user ?? data;

  // Helper to map role string to number
  const mapRole = (role: string): number => {
    switch (role) {
      case 'ROLE_CLIENT': return 2;
      case 'ROLE_FREELANCER': return 3;
      case 'ROLE_ADMIN': return 1;
      case 'ROLE_CUSTOMER_CARE': return 4;
      default: return 1;
    }
  };

  // Helper to map account status string to number  
  const mapAccountStatus = (status: string): number => {
    return status === 'PENDING' ? 0 : 1;
  };

  // Helper to safely parse array fields
  const parseArrayField = (field: any): string[] => {
    if (!field) return [];
    if (Array.isArray(field)) return field;
    if (typeof field === 'string') {
      try {
        const parsed = JSON.parse(field);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [field];
      }
    }
    return [];
  };

  // Helper to map experiences from backend format
  const parseExperiences = (experiences: any[]): ExperienceDTO[] => {
    if (!experiences || !Array.isArray(experiences)) return [];
    
    return experiences.map((exp, index) => {
      // Generate a proper ID if not provided by backend
      const experienceId = exp.id || exp.experience_id || (index + 1);
      
      return {
        id: experienceId,
        user_id: exp.userId || exp.user_id || 0,
        title: exp.title || '',
        description: exp.description || '',
        start_date: exp.startDate || exp.start_date,
        end_date: exp.endDate || exp.end_date,
        organization: exp.organization || '',
        organization_url: exp.organizationUrl || exp.organization_url || '',
        still_working: exp.stillWorking !== undefined ? exp.stillWorking : (exp.still_working || false),
        years_experience: exp.yearsExperience !== undefined ? exp.yearsExperience : (exp.years_experience || 0),
        created_at: exp.createdAt || exp.created_at,
        updated_at: exp.updatedAt || exp.updated_at
      };
    });
  };

  // Helper to map portfolio from backend format
  const parsePortfolio = (portfolio: any[]): PortfolioEntryDTO[] => {
    if (!portfolio || !Array.isArray(portfolio)) return [];
    
    return portfolio.map(entry => ({
      title: entry.title || '',
      description: entry.description || '',
      url: entry.url || '',
      created_at: entry.createdAt
    }));
  };

  // Map backend response to our UserDTO format
  const mapped: UserDTO = {
    user_id: raw.userId,
    full_name: raw.fullName || '',
    email: raw.email || '',
    is_email_verified: raw.isEmailVerified || false,
    msisdn: raw.msisdn || '',
    is_msisdn_verified: raw.isMsisdnVerified || false,
    role: mapRole(raw.role),
    sub_role: 0, // Map subRole if needed
    account_status: mapAccountStatus(raw.accountStatus),
    created_at: raw.createdAt,
    updated_at: raw.updatedAt,
    location: raw.location ? {
      city: raw.location.city || '',
      region: raw.location.region || '',
      country: raw.location.country || '',
      postal_code: raw.location.postalCode || ''
    } : undefined,
    portfolio: parsePortfolio(raw.portfolio),
    skills: parseArrayField(raw.skills),
    is_available: raw.isAvailable || false,
    bio: raw.bio || '',
    job_preferences: parseArrayField(raw.jobPreferences),
    is_profile_complete: raw.isProfileComplete || false,
    company: raw.company,
    skills_category: raw.skillsCategory || '',
    subskills_category: parseArrayField(raw.subskillsCategory),
    experiences: parseExperiences(raw.experiences)
  };

  return mapped;
}

// Auth endpoints
export async function loginUser(email_or_msisdn: string, password: string): Promise<LoginResponse> {
  try {
    const res = await fetch(`${AUTH_BASE_URL}/v1/auth/login`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ email_or_msisdn, password }),
    });
    
    if (!res.ok) {
      const errorText = await res.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText || res.statusText };
      }
      
      // Handle specific backend database parsing errors
      if (errorData.message?.includes('sql: Scan error')) {
        if (errorData.message.includes('skills') || errorData.message.includes('job_preferences') || errorData.message.includes('subskills_category')) {
          throw new Error('Account data needs migration. Please contact support to update your profile format.');
        }
        throw new Error('Database error. Please try again or contact support.');
      }
      
      throw new Error(errorData.message || 'Login failed');
    }
    
    const data = await res.json();
    
    // Helper function to safely parse array fields that might be JSON strings or byte arrays
    const parseArrayField = (field: any): string[] => {
      if (!field) return [];
      if (Array.isArray(field)) return field;
      if (typeof field === 'string') {
        try {
          const parsed = JSON.parse(field);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [field]; // If it's just a string, wrap it in an array
        }
      }
      // Handle the case where field is an object with _type and value
      if (typeof field === 'object' && field.value !== undefined) {
        if (field.value === 'undefined' || field._type === 'undefined') return [];
        return parseArrayField(field.value);
      }
      return [];
    };

    // Helper function to safely parse experiences
    const parseExperiences = (field: any): ExperienceDTO[] => {
      if (!field) return [];
      if (Array.isArray(field)) return field;
      if (typeof field === 'string') {
        try {
          const parsed = JSON.parse(field);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      // Handle the case where field is an object with _type and value
      if (typeof field === 'object' && field.value !== undefined) {
        if (field.value === 'undefined' || field._type === 'undefined') return [];
        return parseExperiences(field.value);
      }
      return [];
    };

    // Helper function to safely parse scalar fields that might be objects with _type and value
    const parseScalarField = (field: any, defaultValue: any = null): any => {
      if (field === null || field === undefined) return defaultValue;
      if (typeof field === 'string' || typeof field === 'number' || typeof field === 'boolean') return field;
      // Handle the case where field is an object with _type and value
      if (typeof field === 'object' && field.value !== undefined) {
        if (field.value === 'undefined' || field._type === 'undefined') return defaultValue;
        return field.value;
      }
      return field || defaultValue;
    };
    
    // Map the API response to our expected format with safe parsing
    const mappedUser: UserDTO = {
      user_id: data.user.userId,
      full_name: data.user.fullName,
      email: data.user.email,
      is_email_verified: data.user.isEmailVerified,
      msisdn: data.user.msisdn,
      is_msisdn_verified: data.user.isMsisdnVerified,
      role: data.user.role === "ROLE_CLIENT" ? 2 : data.user.role === "ROLE_FREELANCER" ? 3 : 1,
      sub_role: 0,
      account_status: data.user.accountStatus === "PENDING" ? 0 : 1,
      location: data.user.location,
      portfolio: data.user.portfolio || [],
      skills: parseArrayField(data.user.skills),
      is_available: parseScalarField(data.user.isAvailable, false),
      bio: parseScalarField(data.user.bio, ''),
      job_preferences: parseArrayField(data.user.jobPreferences),
      skills_category: parseScalarField(data.user.skillsCategory || data.user.skills_category, ''),
      subskills_category: parseArrayField(data.user.subskillsCategory || data.user.subskills_category),
      experiences: parseExperiences(data.user.experiences)
    };

    const loginResponse: LoginResponse = {
      token: data.token,
      user: mappedUser,
      refresh_token: data.refreshToken
    };

    // Persist tokens and user data
    localStorage.setItem("authToken", loginResponse.token);
    localStorage.setItem("refreshToken", loginResponse.refresh_token);
    localStorage.setItem("authUser", JSON.stringify(loginResponse.user));
    
    return loginResponse;
    
  } catch (error) {
    // Re-throw the error with a user-friendly message if needed
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Login failed. Please try again.');
  }
}

export interface RegisterFreelancerPayload {
  full_name: string
  email?: string
  msisdn?: string
  password: string
  location: LocationDTO
  portfolio?: PortfolioEntryDTO[]
  skills?: string[]
  bio?: string
}

export async function registerFreelancer(payload: RegisterFreelancerPayload) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/register`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handle<{ user: UserDTO; message: string }>(res);
}

export async function getUserProfile(user_id: number) {
  return await fetchMappedUser(user_id);
}

export interface UpdateProfilePayload {
  user_id: number
  full_name?: string
  email?: string
  msisdn?: string
  location?: LocationDTO
  skills?: string[]
  bio?: string
  is_available?: boolean
  sub_role?: number
}

export async function updateUserProfile(payload: UpdateProfilePayload) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/profile/${payload.user_id}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handle<{ user: UserDTO; message: string }>(res);
}

export async function sendEmailVerificationCode(email: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/send-email-verification`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email }),
  });
  return handle<{ message: string }>(res);
}

export async function sendPhoneVerificationCode(msisdn: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/send-phone-verification`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ msisdn }),
  });
  return handle<{ message: string }>(res);
}

export async function verifyEmail(user_id: number, verification_code: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/verify-email`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ user_id, verification_code }),
  });
  return handle<{ message: string }>(res);
}

export async function verifyPhone(user_id: number, otp: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/verify-phone`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ user_id, otp }),
  });
  return handle<{ message: string }>(res);
}

export async function requestPasswordReset(email_or_msisdn: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/request-password-reset`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email_or_msisdn }),
  });
  return handle<{ message: string }>(res);
}

export async function resetPassword(user_id: number, reset_code: string, new_password: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/reset-password`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ user_id, reset_code, new_password }),
  });
  return handle<{ message: string }>(res);
}

export async function registerClient(payload: RegisterFreelancerPayload) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/register-clients`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handle<{ user: UserDTO; message: string }>(res);
}

// Profile update interfaces
export interface UpdateFreelancerProfilePayload {
  user_id: number
  full_name?: string
  bio?: string
  skills?: string[]
  is_available?: boolean
  sub_role?: string
  location?: LocationDTO
  portfolio?: PortfolioEntryDTO[]
  skills_category?: string
  subskills_category?: string[]
  experiences?: ExperienceDTO[]
}

export interface UpdateClientProfilePayload {
  user_id: number
  client_type: "INDIVIDUAL" | "ORGANIZATION"
  company_name?: string
  company_description?: string
  job_preferences?: string[]
  service_interests?: string[]
}

// Update freelancer profile
export async function updateFreelancerProfile(payload: UpdateFreelancerProfilePayload) {
  const token = localStorage.getItem('authToken')
  
  // Normalize dates to RFC3339 for protobuf Timestamp and map location keys to backend format
  const toIso = (d?: string) => {
    if (!d) return undefined
    return d.includes('T') ? d : new Date(d).toISOString()
  }

  const normalizedExperiences = (payload.experiences || []).map((exp) => ({
    ...exp,
    start_date: toIso(exp.start_date)!,
    end_date: exp.still_working ? undefined : toIso(exp.end_date),
  }))

  const normalizedSubskills = payload.subskills_category?.filter((s) => s && s.trim() !== '')

  const locationForApi = payload.location
    ? {
        city: payload.location.city,
        region: payload.location.region,
        country: payload.location.country,
        postalCode: payload.location.postal_code,
      }
    : undefined
  
  // Prepare the request body to match backend expectations
  const updatePayload = {
    user_id: payload.user_id,
    full_name: payload.full_name,
    bio: payload.bio || "", // Ensure bio is always a string, never undefined
    skills: payload.skills, // Send as array - backend should handle JSON marshaling
    is_available: payload.is_available,
    sub_role: payload.sub_role,
    location: locationForApi,
    portfolio: payload.portfolio || [],
    skills_category: payload.skills_category,
    subskills_category: normalizedSubskills,
    experiences: normalizedExperiences,
  }
  
  console.log('Sending profile update payload:', updatePayload);
  
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/profile/${payload.user_id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(updatePayload)
  })
  
  const data = await handle<any>(res)
  
  console.log('Received profile update response:', data);
  
  // Map the API response to match our expected format
  const mappedUser: UserDTO = {
    user_id: data.user.userId || data.user.user_id,
    full_name: data.user.fullName || data.user.full_name,
    email: data.user.email,
    is_email_verified: data.user.isEmailVerified || data.user.is_email_verified,
    msisdn: data.user.msisdn,
    is_msisdn_verified: data.user.isMsisdnVerified || data.user.is_msisdn_verified,
    role: data.user.role === "ROLE_FREELANCER" ? 3 : data.user.role === "ROLE_CLIENT" ? 2 : 1,
    sub_role: data.user.subRole || data.user.sub_role,
    account_status: data.user.accountStatus || data.user.account_status,
    created_at: data.user.createdAt || data.user.created_at,
    updated_at: data.user.updatedAt || data.user.updated_at,
    location: data.user.location,
    portfolio: data.user.portfolio || [],
    skills: data.user.skills || [],
    is_available: data.user.isAvailable || data.user.is_available,
    bio: data.user.bio,
    job_preferences: data.user.jobPreferences || data.user.job_preferences || [],
    is_profile_complete: data.user.isProfileComplete || data.user.is_profile_complete,
    skills_category: data.user.skillsCategory || data.user.skills_category,
    subskills_category: data.user.subskillsCategory || data.user.subskills_category || [],
    experiences: data.user.experiences || []
  }
  
  console.log('Mapped user data:', mappedUser);
  // Always refetch the full profile after update so we get normalized arrays and persisted fields
  const refreshedUser = await fetchMappedUser(mappedUser.user_id);
  // Persist latest user to localStorage for consistency
  localStorage.setItem('authUser', JSON.stringify(refreshedUser));
  return {
    user: refreshedUser,
    message: data.message
  }
}

// Update client profile
export async function updateClientProfile(payload: UpdateClientProfilePayload) {
  const token = localStorage.getItem('authToken')
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/client-profile/${payload.user_id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  })
  const data = await handle<any>(res)
  
  // Map the API response to our expected format
  const mappedUser: UserDTO = {
    user_id: data.user.userId,
    full_name: data.user.fullName,
    email: data.user.email,
    is_email_verified: data.user.isEmailVerified,
    msisdn: data.user.msisdn,
    is_msisdn_verified: data.user.isMsisdnVerified,
    role: data.user.role === "ROLE_CLIENT" ? 2 : data.user.role === "ROLE_FREELANCER" ? 1 : 0,
    sub_role: data.user.subRole,
    account_status: data.user.accountStatus,
    created_at: data.user.createdAt,
    updated_at: data.user.updatedAt,
    location: data.user.location,
    portfolio: data.user.portfolio || [],
    skills: data.user.skills || [],
    is_available: data.user.isAvailable,
    bio: data.user.bio,
    job_preferences: data.user.jobPreferences || [],
    is_profile_complete: data.user.isProfileComplete,
    company: data.user.company
  }
  
  return {
    user: mappedUser,
    company: data.company,
    message: data.message
  }
}

// Get client profile with company information
export async function getClientProfile(user_id: number) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/client-profile/${user_id}`, {
    headers: authHeaders(),
  });
  return handle<{ user: UserDTO; company?: { name: string; description: string } }>(res);
}

// Add a single experience for a user
export async function addExperience(payload: {
  user_id: number;
  experience: ExperienceDTO;
}) {
  const toIso = (d?: string) => {
    if (!d) return undefined
    return d.includes('T') ? d : new Date(d).toISOString()
  }

  const exp = payload.experience
  const experienceForApi = {
    ...exp,
    start_date: toIso(exp.start_date)!,
    end_date: exp.still_working ? undefined : toIso(exp.end_date),
  }

  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/experience`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ user_id: payload.user_id, experience: experienceForApi }),
  });
  
  const data = await handle<any>(res);
  
  // Map the API response to match our expected format (same as updateFreelancerProfile)
  const mappedUser: UserDTO = {
    user_id: data.user.userId || data.user.user_id,
    full_name: data.user.fullName || data.user.full_name,
    email: data.user.email,
    is_email_verified: data.user.isEmailVerified || data.user.is_email_verified,
    msisdn: data.user.msisdn,
    is_msisdn_verified: data.user.isMsisdnVerified || data.user.is_msisdn_verified,
    role: data.user.role === "ROLE_FREELANCER" ? 3 : data.user.role === "ROLE_CLIENT" ? 2 : 1,
    sub_role: data.user.subRole || data.user.sub_role,
    account_status: data.user.accountStatus || data.user.account_status,
    created_at: data.user.createdAt || data.user.created_at,
    updated_at: data.user.updatedAt || data.user.updated_at,
    location: data.user.location,
    portfolio: data.user.portfolio || [],
    skills: data.user.skills || [],
    is_available: data.user.isAvailable || data.user.is_available,
    bio: data.user.bio,
    job_preferences: data.user.jobPreferences || data.user.job_preferences || [],
    is_profile_complete: data.user.isProfileComplete || data.user.is_profile_complete,
    skills_category: data.user.skillsCategory || data.user.skills_category,
    subskills_category: data.user.subskillsCategory || data.user.subskills_category || [],
    experiences: data.user.experiences || []
  }
  
  // After adding an experience, refetch the full, normalized user profile
  const refreshedUser = await fetchMappedUser(mappedUser.user_id);
  localStorage.setItem('authUser', JSON.stringify(refreshedUser));
  return {
    user: refreshedUser,
    message: data.message
  };
}

// Update a single experience for a user
export async function updateExperience(payload: {
  experience: ExperienceDTO;
}) {
  const toIso = (d?: string) => {
    if (!d) return undefined
    return d.includes('T') ? d : new Date(d).toISOString()
  }

  const exp = payload.experience
  const experienceForApi = {
    id: exp.id,
    user_id: exp.user_id,
    title: exp.title,
    description: exp.description,
    start_date: toIso(exp.start_date)!,
    end_date: exp.still_working ? null : toIso(exp.end_date),
    organization: exp.organization,
    organization_url: exp.organization_url,
    still_working: exp.still_working,
    years_experience: exp.years_experience
  }

  console.log('Updating experience with ID:', exp.id, 'API payload:', experienceForApi);

  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/experience/${exp.id}`, {
    method: "PATCH", 
    headers: authHeaders(),
    body: JSON.stringify({ experience: experienceForApi }),
  });
  
  const data = await handle<{ success: boolean; message: string }>(res);
  
  return {
    success: data.success,
    message: data.message
  };
}

// Delete a single experience for a user
export async function deleteExperience(experienceId: number) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/experience/${experienceId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  
  const data = await handle<{ success: boolean; message: string }>(res);
  
  return {
    success: data.success,
    message: data.message
  };
}

export function logout() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("authUser");
}
