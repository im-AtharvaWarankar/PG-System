import type {
  ApiResponse,
  Lead,
  LeadFilters,
  Property,
  PropertyFilters,
  Booking,
  BookingFilters,
  Visit,
  Conversation,
  Message,
  AnalyticsData,
  Zone,
  Notification,
  MatchingCriteria,
  MatchedBed,
  Reservation,
  PaginationParams,
  User,
} from '@/types'

// ─── API Base ─────────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || '/api'

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('gharpayy_token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers })

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: 'Request failed' }))
    throw new ApiError(res.status, errorData.message || 'Request failed', errorData)
  }

  return res.json()
}

function get<T>(endpoint: string) {
  return request<T>(endpoint, { method: 'GET' })
}

function post<T>(endpoint: string, data: unknown) {
  return request<T>(endpoint, { method: 'POST', body: JSON.stringify(data) })
}

function patch<T>(endpoint: string, data: unknown) {
  return request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(data) })
}

function del<T>(endpoint: string) {
  return request<T>(endpoint, { method: 'DELETE' })
}

function buildQuery(params: Record<string, unknown>): string {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      if (Array.isArray(v)) v.forEach((i) => q.append(k, String(i)))
      else q.append(k, String(v))
    }
  })
  const s = q.toString()
  return s ? `?${s}` : ''
}

// ─────────────────────────────────────────────────────────────────────────────
//  AUTH
// ─────────────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    post<{ user: User; token: string }>('/auth/login', { email, password }),

  register: (data: { name: string; email: string; phone: string; password: string; role: string }) =>
    post<{ user: User; token: string }>('/auth/register', data),

  getMe: () => get<User>('/auth/me'),

  logout: () => post<null>('/auth/logout', {}),

  refreshToken: () => post<{ token: string }>('/auth/refresh', {}),
}

// ─────────────────────────────────────────────────────────────────────────────
//  LEADS
// ─────────────────────────────────────────────────────────────────────────────
export const leadsApi = {
  getLeads: (filters?: LeadFilters & PaginationParams) =>
    get<Lead[]>(`/leads${buildQuery(filters || {})}`),

  getLead: (id: string) => get<Lead>(`/leads/${id}`),

  createLead: (data: Partial<Lead>) => post<Lead>('/leads', data),

  updateLead: (id: string, data: Partial<Lead>) => patch<Lead>(`/leads/${id}`, data),

  deleteLead: (id: string) => del<null>(`/leads/${id}`),

  addActivity: (leadId: string, data: { type: string; description: string; metadata?: Record<string, unknown> }) =>
    post<Lead>(`/leads/${leadId}/activities`, data),

  importCsv: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return request<{ imported: number; failed: number }>('/leads/import', {
      method: 'POST',
      body: formData,
      headers: {},
    })
  },

  updatePipelineStage: (leadId: string, status: string) =>
    patch<Lead>(`/leads/${leadId}/stage`, { status }),
}

// ─────────────────────────────────────────────────────────────────────────────
//  PROPERTIES
// ─────────────────────────────────────────────────────────────────────────────
export const propertiesApi = {
  getProperties: (filters?: PropertyFilters & PaginationParams) =>
    get<Property[]>(`/properties${buildQuery(filters || {})}`),

  getProperty: (id: string) => get<Property>(`/properties/${id}`),

  createProperty: (data: Partial<Property>) => post<Property>('/properties', data),

  updateProperty: (id: string, data: Partial<Property>) =>
    patch<Property>(`/properties/${id}`, data),

  deleteProperty: (id: string) => del<null>(`/properties/${id}`),

  getPropertyRooms: (propertyId: string) =>
    get<Property['rooms']>(`/properties/${propertyId}/rooms`),

  getNearbyProperties: (lat: number, lng: number, radiusKm = 5) =>
    get<Property[]>(`/properties/nearby${buildQuery({ lat, lng, radius: radiusKm })}`),
}

// ─────────────────────────────────────────────────────────────────────────────
//  BOOKINGS
// ─────────────────────────────────────────────────────────────────────────────
export const bookingsApi = {
  getBookings: (filters?: BookingFilters & PaginationParams) =>
    get<Booking[]>(`/bookings${buildQuery(filters || {})}`),

  getBooking: (id: string) => get<Booking>(`/bookings/${id}`),

  createBooking: (data: Partial<Booking>) => post<Booking>('/bookings', data),

  confirmBooking: (id: string) => patch<Booking>(`/bookings/${id}/confirm`, {}),

  cancelBooking: (id: string, reason: string) =>
    patch<Booking>(`/bookings/${id}/cancel`, { reason }),

  updatePayment: (id: string, amount: number) =>
    patch<Booking>(`/bookings/${id}/payment`, { amount }),
}

// ─────────────────────────────────────────────────────────────────────────────
//  RESERVATIONS
// ─────────────────────────────────────────────────────────────────────────────
export const reservationsApi = {
  createReservation: (data: { leadId: string; bedId: string; propertyId: string }) =>
    post<Reservation>('/reservations', data),

  getReservations: () => get<Reservation[]>('/reservations'),

  cancelReservation: (id: string) => patch<Reservation>(`/reservations/${id}/cancel`, {}),
}

// ─────────────────────────────────────────────────────────────────────────────
//  VISITS
// ─────────────────────────────────────────────────────────────────────────────
export const visitsApi = {
  getVisits: (params?: { agentId?: string; status?: string; dateFrom?: string; dateTo?: string }) =>
    get<Visit[]>(`/visits${buildQuery(params || {})}`),

  getVisit: (id: string) => get<Visit>(`/visits/${id}`),

  scheduleVisit: (data: Partial<Visit>) => post<Visit>('/visits', data),

  updateVisit: (id: string, data: Partial<Visit>) => patch<Visit>(`/visits/${id}`, data),

  completeVisit: (id: string, feedback: string, rating: number) =>
    patch<Visit>(`/visits/${id}/complete`, { feedback, rating }),

  cancelVisit: (id: string) => patch<Visit>(`/visits/${id}/cancel`, {}),
}

// ─────────────────────────────────────────────────────────────────────────────
//  CONVERSATIONS
// ─────────────────────────────────────────────────────────────────────────────
export const conversationsApi = {
  list: (params?: { status?: string; channel?: string }) =>
    get<Conversation[]>(`/conversations${buildQuery(params || {})}`),

  getConversations: (params?: { status?: string; channel?: string }) =>
    get<Conversation[]>(`/conversations${buildQuery(params || {})}`),

  getConversation: (id: string) => get<Conversation>(`/conversations/${id}`),

  getMessages: (conversationId: string) =>
    get<Message[]>(`/conversations/${conversationId}/messages`),

  sendMessage: (conversationId: string, content: string | { content: string; type: string }) =>
    post<Message>(`/conversations/${conversationId}/messages`,
      typeof content === 'string' ? { content, type: 'text' } : content),

  updateStatus: (id: string, status: string) =>
    patch<Conversation>(`/conversations/${id}/status`, { status }),

  assignAgent: (id: string, agentId: string) =>
    patch<Conversation>(`/conversations/${id}/assign`, { agentId }),
}

// ─────────────────────────────────────────────────────────────────────────────
//  ANALYTICS
// ─────────────────────────────────────────────────────────────────────────────
export const analyticsApi = {
  getDashboardData: () => get<AnalyticsData>('/analytics/dashboard'),

  getLeadAnalytics: (period: '7d' | '30d' | '90d' | '1y') =>
    get<AnalyticsData['leads']>(`/analytics/leads?period=${period}`),

  getBookingAnalytics: (period: '7d' | '30d' | '90d' | '1y') =>
    get<AnalyticsData['bookings']>(`/analytics/bookings?period=${period}`),

  getInventoryAnalytics: () => get<AnalyticsData['inventory']>('/analytics/inventory'),

  getAgentPerformance: () =>
    get<{ agentId: string; name: string; leads: number; conversions: number; visits: number }[]>(
      '/analytics/agents',
    ),
}

// ─────────────────────────────────────────────────────────────────────────────
//  ZONES
// ─────────────────────────────────────────────────────────────────────────────
export const zonesApi = {
  list: () => get<Zone[]>('/zones'),
  getZones: () => get<Zone[]>('/zones'),
  getZone: (id: string) => get<Zone>(`/zones/${id}`),
  createZone: (data: Partial<Zone>) => post<Zone>('/zones', data),
  updateZone: (id: string, data: Partial<Zone>) => patch<Zone>(`/zones/${id}`, data),
}

// ─────────────────────────────────────────────────────────────────────────────
//  MATCHING ENGINE
// ─────────────────────────────────────────────────────────────────────────────
export const matchingApi = {
  findMatches: (criteria: MatchingCriteria) =>
    post<MatchedBed[]>('/matching/search', criteria),

  search: (criteria: MatchingCriteria) =>
    post<MatchedBed[]>('/matching/search', criteria),

  getRecommendations: (leadId: string) =>
    get<MatchedBed[]>(`/matching/recommendations/${leadId}`),
}

// ─────────────────────────────────────────────────────────────────────────────
//  NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────
export const notificationsApi = {
  getNotifications: () => get<Notification[]>('/notifications'),

  markRead: (id: string) => patch<Notification>(`/notifications/${id}/read`, {}),

  markAllRead: () => patch<null>('/notifications/read-all', {}),

  deleteNotification: (id: string) => del<null>(`/notifications/${id}`),
}

// ─────────────────────────────────────────────────────────────────────────────
//  USERS / AGENTS
// ─────────────────────────────────────────────────────────────────────────────
export const usersApi = {
  getAgents: () => get<User[]>('/users?role=agent'),

  getUser: (id: string) => get<User>(`/users/${id}`),

  updateProfile: (id: string, data: Partial<User>) => patch<User>(`/users/${id}`, data),
}

export { ApiError }
