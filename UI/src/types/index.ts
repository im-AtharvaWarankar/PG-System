// ─── API Response Wrapper ─────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
  meta?: {
    total?: number
    page?: number
    limit?: number
    totalPages?: number
  }
}

// ─── User & Auth ──────────────────────────────────────────────────────────────
export type UserRole = 'customer' | 'agent' | 'owner' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
  avatar?: string
  createdAt: string
  isVerified: boolean
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

// ─── Property & Inventory ─────────────────────────────────────────────────────
export type PropertyType = 'pg' | 'hostel' | 'apartment' | 'villa' | 'studio'
export type PropertyStatus = 'active' | 'inactive' | 'pending' | 'draft'
export type BedStatus = 'available' | 'occupied' | 'reserved' | 'maintenance'
export type RoomType = 'single' | 'double' | 'triple' | 'quad' | 'dormitory'
export type FurnishingType = 'furnished' | 'semi-furnished' | 'unfurnished'
export type GenderPolicy = 'male' | 'female' | 'unisex'

export interface Amenity {
  id: string
  name: string
  icon: string
  category: 'basic' | 'premium' | 'security' | 'food'
}

export interface PropertyImage {
  id: string
  url: string
  alt: string
  isPrimary: boolean
}

export interface Address {
  street: string
  locality: string
  city: string
  state: string
  pincode: string
  landmark?: string
  coordinates: {
    lat: number
    lng: number
  }
}

export interface Bed {
  id: string
  bedNumber: string
  roomId: string
  status: BedStatus
  monthlyRent: number
  deposit: number
  features: string[]
  currentTenantId?: string
  availableFrom?: string
}

export interface Room {
  id: string
  roomNumber: string
  propertyId: string
  type: RoomType
  floor: number
  totalBeds: number
  availableBeds: number
  monthlyRent: number
  beds: Bed[]
  amenities: string[]
  images: PropertyImage[]
}

export interface Property {
  id: string
  name: string
  ownerId: string
  type: PropertyType
  status: PropertyStatus
  description: string
  address: Address
  totalRooms: number
  totalBeds: number
  availableBeds: number
  rating: number
  reviewCount: number
  priceRange: { min: number; max: number }
  furnishing: FurnishingType
  genderPolicy: GenderPolicy
  amenities: Amenity[]
  images: PropertyImage[]
  rooms: Room[]
  rules: string[]
  establishedYear: number
  createdAt: string
  updatedAt: string
  viewCount: number
  isVerified: boolean
  isFeatured: boolean
}

// ─── Lead & CRM ───────────────────────────────────────────────────────────────
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'site_visit' | 'negotiation' | 'converted' | 'lost'
export type LeadSource = 'website' | 'referral' | 'social' | 'walk_in' | 'call' | 'whatsapp' | 'portal'
export type LeadPriority = 'low' | 'medium' | 'high' | 'urgent'
export type BudgetRange = 'below_5k' | '5k_10k' | '10k_15k' | '15k_20k' | '20k_plus'

export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  source: LeadSource
  status: LeadStatus
  priority: LeadPriority
  assignedAgentId: string
  assignedAgent?: User
  budget: BudgetRange
  preferredLocation: string[]
  preferredGender: GenderPolicy
  moveInDate: string
  notes: string
  tags: string[]
  activities: LeadActivity[]
  nextFollowUp?: string
  convertedAt?: string
  lostReason?: string
  createdAt: string
  updatedAt: string
}

export interface LeadActivity {
  id: string
  leadId: string
  type: 'call' | 'message' | 'email' | 'visit' | 'note' | 'status_change'
  description: string
  agentId: string
  agent?: User
  metadata?: Record<string, unknown>
  createdAt: string
}

// ─── Pipeline ─────────────────────────────────────────────────────────────────
export interface PipelineStage {
  id: string
  name: string
  color: string
  order: number
  leads: Lead[]
  totalValue?: number
}

// ─── Visit ────────────────────────────────────────────────────────────────────
export type VisitStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled' | 'no_show'

export interface Visit {
  id: string
  leadId: string
  lead?: Lead
  propertyId: string
  property?: Property
  agentId: string
  agent?: User
  scheduledAt: string
  duration: number
  status: VisitStatus
  notes: string
  feedback?: string
  rating?: number
  createdAt: string
  updatedAt: string
}

// ─── Booking & Reservation ────────────────────────────────────────────────────
export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'overdue' | 'refunded'

export interface Booking {
  id: string
  bookingNumber: string
  customerId: string
  customer?: User
  propertyId: string
  property?: Property
  roomId: string
  room?: Room
  bedId: string
  bed?: Bed
  agentId?: string
  agent?: User
  checkIn: string
  checkOut?: string
  duration: number
  monthlyRent: number
  deposit: number
  totalAmount: number
  paidAmount: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  documents: string[]
  notes: string
  createdAt: string
  updatedAt: string
}

export interface Reservation {
  id: string
  leadId: string
  lead?: Lead
  bedId: string
  bed?: Bed
  propertyId: string
  reservedUntil: string
  amount: number
  status: 'active' | 'expired' | 'converted'
  createdAt: string
}

// ─── Conversation & Chat ──────────────────────────────────────────────────────
export type ConversationStatus = 'open' | 'pending' | 'resolved' | 'spam'
export type MessageType = 'text' | 'image' | 'document' | 'voice' | 'system'
export type Channel = 'whatsapp' | 'web' | 'email' | 'sms'

export interface Message {
  id: string
  conversationId: string
  senderId: string
  senderType?: 'agent' | 'guest' | 'system'
  sender?: User
  content?: string
  body?: string
  type?: MessageType
  channel?: Channel
  isRead?: boolean
  readAt?: string | null
  attachments?: string[]
  createdAt: string
}

export interface Conversation {
  id: string
  leadId?: string
  lead?: Lead
  customerId?: string
  customer?: User
  guestName?: string
  agentId?: string
  agent?: User
  channel: Channel
  status: ConversationStatus
  subject: string
  lastMessage?: string
  lastMessageAt?: string
  unreadCount: number
  messages?: Message[]
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface ConversationFilters {
  status?: ConversationStatus
  channel?: Channel
  search?: string
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface KpiMetric {
  label: string
  value: number | string
  change: number
  changeType: 'increase' | 'decrease' | 'neutral'
  prefix?: string
  suffix?: string
  color: string
}

export interface AnalyticsData {
  leads: {
    total: number
    new: number
    converted: number
    conversionRate: number
    bySource: Record<LeadSource, number>
    byStatus: Record<LeadStatus, number>
    trend: { date: string; count: number }[]
  }
  bookings: {
    total: number
    thisMonth: number
    revenue: number
    avgRent: number
    trend: { date: string; count: number; revenue: number }[]
  }
  visits: {
    total: number
    completed: number
    conversionRate: number
    trend: { date: string; count: number }[]
  }
  inventory: {
    totalProperties: number
    totalBeds: number
    occupiedBeds: number
    occupancyRate: number
    availableBeds: number
  }
}

// ─── Zone / Location ──────────────────────────────────────────────────────────
export interface Zone {
  id: string
  name: string
  city: string
  state: string
  boundaries: [number, number][]
  coordinates?: number[]
  propertiesCount: number
  properties?: number
  avgRent: number
  occupancyRate: number
  demandScore: number
  demandLevel?: 'high' | 'medium' | 'low'
  activeLeads?: number
  availableBeds?: number
}

// ─── Notification ─────────────────────────────────────────────────────────────
export type NotificationType = 'lead' | 'booking' | 'visit' | 'payment' | 'system' | 'message'

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  isRead: boolean
  actionUrl?: string
  metadata?: Record<string, unknown>
  createdAt: string
}

// ─── Filters & Pagination ─────────────────────────────────────────────────────
export interface PaginationParams {
  page: number
  limit: number
}

export interface LeadFilters {
  status?: LeadStatus
  source?: LeadSource
  priority?: LeadPriority
  assignedAgentId?: string
  dateFrom?: string
  dateTo?: string
  search?: string
}

export interface PropertyFilters {
  type?: PropertyType
  status?: PropertyStatus
  genderPolicy?: GenderPolicy
  priceMin?: number
  priceMax?: number
  city?: string
  amenities?: string[]
  search?: string
  lat?: number
  lng?: number
  radius?: number
}

export interface BookingFilters {
  status?: BookingStatus
  paymentStatus?: PaymentStatus
  dateFrom?: string
  dateTo?: string
  propertyId?: string
  search?: string
}

// ─── Matching Engine ──────────────────────────────────────────────────────────
export interface MatchingCriteria {
  budget?: BudgetRange
  maxBudget?: number
  preferredLocations?: string[]
  preferredArea?: string
  genderPreference?: GenderPolicy
  gender?: GenderPolicy
  roomType?: RoomType
  moveInDate?: string
  amenities?: string[]
  propertyTypes?: PropertyType[]
  maxDistanceKm?: number
}

export interface MatchedBed {
  bed: Bed
  room: Room
  property: Property
  propertyName?: string
  roomNumber?: string
  zone?: string
  amenities?: string[]
  score: number
  matchScore?: number
  distanceKm?: number
  matchReasons?: string[]
}
