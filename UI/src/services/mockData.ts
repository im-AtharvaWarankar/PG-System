import type { Lead, Property, Booking, Visit, AnalyticsData, Notification, Zone, MatchedBed, Conversation, Message } from '@/types'

// ─── Mock Leads ───────────────────────────────────────────────────────────────
export const mockLeads: Lead[] = [
  {
    id: 'lead-001', name: 'Aarav Sharma', email: 'aarav@gmail.com', phone: '+91 98765 43210',
    source: 'website', status: 'new', priority: 'high', assignedAgentId: 'agent-001',
    budget: '10k_15k', preferredLocation: ['Koramangala', 'HSR Layout'], preferredGender: 'male',
    moveInDate: '2026-04-01', notes: 'Looking for furnished PG near office', tags: ['IT professional', 'non-veg'],
    activities: [], nextFollowUp: '2026-03-15T10:00:00Z', createdAt: '2026-03-01T09:00:00Z', updatedAt: '2026-03-10T14:00:00Z',
  },
  {
    id: 'lead-002', name: 'Priya Singh', email: 'priya.singh@outlook.com', phone: '+91 87654 32109',
    source: 'referral', status: 'contacted', priority: 'medium', assignedAgentId: 'agent-002',
    budget: '5k_10k', preferredLocation: ['Indiranagar', 'Whitefield'], preferredGender: 'female',
    moveInDate: '2026-03-20', notes: 'Student, looking for hostel', tags: ['student', 'veg'],
    activities: [], nextFollowUp: '2026-03-12T11:00:00Z', createdAt: '2026-03-02T10:00:00Z', updatedAt: '2026-03-09T16:00:00Z',
  },
  {
    id: 'lead-003', name: 'Rahul Mehta', email: 'rahul.m@techcorp.in', phone: '+91 76543 21098',
    source: 'social', status: 'qualified', priority: 'high', assignedAgentId: 'agent-001',
    budget: '15k_20k', preferredLocation: ['Electronic City', 'BTM Layout'], preferredGender: 'male',
    moveInDate: '2026-04-15', notes: 'Prefers attached bathroom, AC room', tags: ['IT professional', 'premium'],
    activities: [], nextFollowUp: '2026-03-14T09:00:00Z', createdAt: '2026-03-03T11:00:00Z', updatedAt: '2026-03-08T13:00:00Z',
  },
  {
    id: 'lead-004', name: 'Sneha Patel', email: 'sneha.patel@gmail.com', phone: '+91 65432 10987',
    source: 'call', status: 'site_visit', priority: 'urgent', assignedAgentId: 'agent-003',
    budget: '10k_15k', preferredLocation: ['Koramangala', 'Silk Board'], preferredGender: 'female',
    moveInDate: '2026-03-25', notes: 'Urgent need, flexible on location', tags: ['corporate'],
    activities: [], createdAt: '2026-03-04T12:00:00Z', updatedAt: '2026-03-11T10:00:00Z',
  },
  {
    id: 'lead-005', name: 'Kiran Kumar', email: 'kiran.k@startup.io', phone: '+91 54321 09876',
    source: 'whatsapp', status: 'negotiation', priority: 'medium', assignedAgentId: 'agent-002',
    budget: '20k_plus', preferredLocation: ['Jayanagar', 'JP Nagar'], preferredGender: 'unisex',
    moveInDate: '2026-05-01', notes: 'Startup founder, needs dedicated workspace too', tags: ['premium', 'studio'],
    activities: [], createdAt: '2026-03-05T13:00:00Z', updatedAt: '2026-03-10T17:00:00Z',
  },
  {
    id: 'lead-006', name: 'Anita Reddy', email: 'anita.r@college.edu', phone: '+91 43210 98765',
    source: 'portal', status: 'converted', priority: 'low', assignedAgentId: 'agent-001',
    budget: '5k_10k', preferredLocation: ['Rajajinagar', 'Vijayanagar'], preferredGender: 'female',
    moveInDate: '2026-02-01', notes: 'Second year student, budget conscious', tags: ['student', 'veg'],
    activities: [], convertedAt: '2026-02-15T10:00:00Z', createdAt: '2026-01-20T09:00:00Z', updatedAt: '2026-02-15T10:00:00Z',
  },
  {
    id: 'lead-007', name: 'Vijay Nair', email: 'vijay.n@mnc.com', phone: '+91 32109 87654',
    source: 'walk_in', status: 'lost', priority: 'low', assignedAgentId: 'agent-003',
    budget: '10k_15k', preferredLocation: ['Marathahalli'], preferredGender: 'male',
    moveInDate: '2026-03-01', notes: 'Found another place', tags: ['IT professional'],
    activities: [], lostReason: 'Found better deal at another provider', createdAt: '2026-02-25T10:00:00Z', updatedAt: '2026-03-05T14:00:00Z',
  },
  {
    id: 'lead-008', name: 'Meera Joshi', email: 'meera.j@design.co', phone: '+91 21098 76543',
    source: 'website', status: 'new', priority: 'medium', assignedAgentId: 'agent-002',
    budget: '15k_20k', preferredLocation: ['MG Road', 'Richmond Road'], preferredGender: 'female',
    moveInDate: '2026-04-10', notes: 'Designer, needs good WiFi and quiet environment', tags: ['creative', 'premium'],
    activities: [], nextFollowUp: '2026-03-13T14:00:00Z', createdAt: '2026-03-10T08:00:00Z', updatedAt: '2026-03-10T08:00:00Z',
  },
]

// ─── Mock Properties ──────────────────────────────────────────────────────────
export const mockProperties: Property[] = [
  {
    id: 'prop-001', name: 'GreenLeaf PG Koramangala', ownerId: 'owner-001',
    type: 'pg', status: 'active', description: 'Premium PG accommodation in the heart of Koramangala with modern amenities.',
    address: {
      street: '47, 4th Cross, 6th Block', locality: 'Koramangala', city: 'Bengaluru',
      state: 'Karnataka', pincode: '560095', landmark: 'Near Forum Mall',
      coordinates: { lat: 12.9352, lng: 77.6245 },
    },
    totalRooms: 20, totalBeds: 60, availableBeds: 8,
    rating: 4.7, reviewCount: 124,
    priceRange: { min: 8000, max: 15000 },
    furnishing: 'furnished', genderPolicy: 'male',
    amenities: [
      { id: 'a1', name: 'WiFi', icon: 'wifi', category: 'basic' },
      { id: 'a2', name: 'AC', icon: 'aircon', category: 'premium' },
      { id: 'a3', name: 'Meals', icon: 'food', category: 'food' },
      { id: 'a4', name: 'Security', icon: 'security', category: 'security' },
      { id: 'a5', name: 'Gym', icon: 'gym', category: 'premium' },
      { id: 'a6', name: 'Laundry', icon: 'laundry', category: 'basic' },
    ],
    images: [
      { id: 'img1', url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', alt: 'Common area', isPrimary: true },
      { id: 'img2', url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', alt: 'Room', isPrimary: false },
    ],
    rooms: [], rules: ['No smoking', 'No pets', 'Guest allowed till 10 PM'],
    establishedYear: 2019, createdAt: '2024-01-10T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z',
    viewCount: 3421, isVerified: true, isFeatured: true,
  },
  {
    id: 'prop-002', name: 'SkyHome Girls PG Indiranagar', ownerId: 'owner-002',
    type: 'pg', status: 'active', description: 'Safe and comfortable girls PG with homely food and 24/7 security.',
    address: {
      street: '12, 12th Main Road', locality: 'Indiranagar', city: 'Bengaluru',
      state: 'Karnataka', pincode: '560038', landmark: 'Near 100 Feet Road',
      coordinates: { lat: 12.9784, lng: 77.6408 },
    },
    totalRooms: 15, totalBeds: 40, availableBeds: 5,
    rating: 4.5, reviewCount: 89,
    priceRange: { min: 7000, max: 12000 },
    furnishing: 'furnished', genderPolicy: 'female',
    amenities: [
      { id: 'a1', name: 'WiFi', icon: 'wifi', category: 'basic' },
      { id: 'a3', name: 'Meals', icon: 'food', category: 'food' },
      { id: 'a4', name: 'CCTV', icon: 'security', category: 'security' },
      { id: 'a7', name: 'Hot Water', icon: 'water', category: 'basic' },
    ],
    images: [
      { id: 'img3', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', alt: 'Front', isPrimary: true },
    ],
    rooms: [], rules: ['No male visitors after 9 PM', 'Veg only kitchen'],
    establishedYear: 2021, createdAt: '2024-03-15T00:00:00Z', updatedAt: '2026-02-20T00:00:00Z',
    viewCount: 2187, isVerified: true, isFeatured: false,
  },
  {
    id: 'prop-003', name: 'Elite Hostel HSR Layout', ownerId: 'owner-001',
    type: 'hostel', status: 'active', description: 'Budget-friendly co-living space for working professionals.',
    address: {
      street: '34, Sector 2, HSR Layout', locality: 'HSR Layout', city: 'Bengaluru',
      state: 'Karnataka', pincode: '560102', landmark: 'Near BDA Complex',
      coordinates: { lat: 12.9121, lng: 77.6446 },
    },
    totalRooms: 30, totalBeds: 90, availableBeds: 12,
    rating: 4.3, reviewCount: 256,
    priceRange: { min: 5000, max: 9000 },
    furnishing: 'semi-furnished', genderPolicy: 'unisex',
    amenities: [
      { id: 'a1', name: 'WiFi', icon: 'wifi', category: 'basic' },
      { id: 'a8', name: 'Power Backup', icon: 'power', category: 'basic' },
      { id: 'a9', name: 'Parking', icon: 'parking', category: 'basic' },
    ],
    images: [
      { id: 'img4', url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800', alt: 'Building exterior', isPrimary: true },
    ],
    rooms: [], rules: ['Quiet hours after 11 PM'],
    establishedYear: 2020, createdAt: '2024-06-01T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z',
    viewCount: 5632, isVerified: true, isFeatured: true,
  },
]

// ─── Mock Bookings ────────────────────────────────────────────────────────────
export const mockBookings: Booking[] = [
  {
    id: 'book-001', bookingNumber: 'GP-2026-001', customerId: 'cust-001',
    propertyId: 'prop-001', roomId: 'room-001', bedId: 'bed-001', agentId: 'agent-001',
    checkIn: '2026-02-01', duration: 12, monthlyRent: 12000, deposit: 24000,
    totalAmount: 144000, paidAmount: 36000, status: 'active', paymentStatus: 'partial',
    documents: [], notes: 'Paid 3 months advance',
    createdAt: '2026-01-25T10:00:00Z', updatedAt: '2026-02-01T09:00:00Z',
  },
  {
    id: 'book-002', bookingNumber: 'GP-2026-002', customerId: 'cust-002',
    propertyId: 'prop-002', roomId: 'room-005', bedId: 'bed-012', agentId: 'agent-002',
    checkIn: '2026-01-15', duration: 6, monthlyRent: 9500, deposit: 19000,
    totalAmount: 57000, paidAmount: 57000, status: 'active', paymentStatus: 'paid',
    documents: [], notes: '',
    createdAt: '2026-01-10T11:00:00Z', updatedAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'book-003', bookingNumber: 'GP-2026-003', customerId: 'cust-003',
    propertyId: 'prop-003', roomId: 'room-010', bedId: 'bed-028',
    checkIn: '2026-03-01', duration: 3, monthlyRent: 7000, deposit: 14000,
    totalAmount: 21000, paidAmount: 0, status: 'confirmed', paymentStatus: 'pending',
    documents: [], notes: 'Short stay',
    createdAt: '2026-02-20T14:00:00Z', updatedAt: '2026-02-20T14:00:00Z',
  },
]

// ─── Mock Visits ──────────────────────────────────────────────────────────────
export const mockVisits: Visit[] = [
  {
    id: 'visit-001', leadId: 'lead-001', propertyId: 'prop-001', agentId: 'agent-001',
    scheduledAt: '2026-03-12T11:00:00Z', duration: 60, status: 'scheduled',
    notes: 'Customer interested in double room with AC', createdAt: '2026-03-10T09:00:00Z', updatedAt: '2026-03-10T09:00:00Z',
  },
  {
    id: 'visit-002', leadId: 'lead-003', propertyId: 'prop-003', agentId: 'agent-001',
    scheduledAt: '2026-03-11T15:00:00Z', duration: 45, status: 'completed',
    notes: 'Quick visit', feedback: 'Liked the property, price too high', rating: 4,
    createdAt: '2026-03-08T10:00:00Z', updatedAt: '2026-03-11T16:00:00Z',
  },
  {
    id: 'visit-003', leadId: 'lead-004', propertyId: 'prop-002', agentId: 'agent-003',
    scheduledAt: '2026-03-13T10:00:00Z', duration: 30, status: 'scheduled',
    notes: 'Urgent requirement', createdAt: '2026-03-11T08:00:00Z', updatedAt: '2026-03-11T08:00:00Z',
  },
]

// ─── Mock Analytics ───────────────────────────────────────────────────────────
export const mockAnalytics: AnalyticsData = {
  leads: {
    total: 248, new: 34, converted: 89,
    conversionRate: 35.9,
    bySource: { website: 80, referral: 45, social: 38, walk_in: 22, call: 35, whatsapp: 18, portal: 10 },
    byStatus: { new: 34, contacted: 42, qualified: 51, site_visit: 28, negotiation: 22, converted: 89, lost: 32 },
    trend: [
      { date: '2026-03-04', count: 8 }, { date: '2026-03-05', count: 12 }, { date: '2026-03-06', count: 6 },
      { date: '2026-03-07', count: 9 }, { date: '2026-03-08', count: 15 }, { date: '2026-03-09', count: 11 },
      { date: '2026-03-10', count: 18 }, { date: '2026-03-11', count: 14 },
    ],
  },
  bookings: {
    total: 184, thisMonth: 23, revenue: 4820000, avgRent: 10500,
    trend: [
      { date: '2026-03-04', count: 3, revenue: 105000 }, { date: '2026-03-05', count: 4, revenue: 168000 },
      { date: '2026-03-06', count: 2, revenue: 84000 }, { date: '2026-03-07', count: 5, revenue: 215000 },
      { date: '2026-03-08', count: 3, revenue: 126000 }, { date: '2026-03-09', count: 6, revenue: 252000 },
      { date: '2026-03-10', count: 4, revenue: 168000 }, { date: '2026-03-11', count: 7, revenue: 294000 },
    ],
  },
  visits: {
    total: 312, completed: 287, conversionRate: 28.4,
    trend: [
      { date: '2026-03-04', count: 12 }, { date: '2026-03-05', count: 18 }, { date: '2026-03-06', count: 8 },
      { date: '2026-03-07', count: 15 }, { date: '2026-03-08', count: 22 }, { date: '2026-03-09', count: 17 },
      { date: '2026-03-10', count: 24 }, { date: '2026-03-11', count: 19 },
    ],
  },
  inventory: {
    totalProperties: 48, totalBeds: 1840, occupiedBeds: 1524, occupancyRate: 82.8, availableBeds: 316,
  },
}

// ─── Mock Notifications ───────────────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  { id: 'notif-001', userId: 'agent-001', type: 'lead', title: 'New Lead Assigned', body: 'Aarav Sharma has been assigned to you from website source.', isRead: false, actionUrl: '/leads/lead-001', createdAt: '2026-03-11T08:30:00Z' },
  { id: 'notif-002', userId: 'agent-001', type: 'visit', title: 'Visit Scheduled', body: 'Site visit for Aarav Sharma at GreenLeaf PG tomorrow at 11 AM.', isRead: false, actionUrl: '/visits', createdAt: '2026-03-10T14:00:00Z' },
  { id: 'notif-003', userId: 'agent-001', type: 'booking', title: 'Booking Confirmed', body: 'Booking GP-2026-003 has been confirmed for Kiran Kumar.', isRead: true, actionUrl: '/bookings/book-003', createdAt: '2026-03-09T11:00:00Z' },
  { id: 'notif-004', userId: 'agent-001', type: 'payment', title: 'Payment Overdue', body: 'Booking GP-2026-001 has a pending payment of ₹12,000.', isRead: false, actionUrl: '/bookings/book-001', createdAt: '2026-03-08T09:00:00Z' },
  { id: 'notif-005', userId: 'agent-001', type: 'message', title: 'New Message', body: 'Priya Singh sent you a message about PG availability.', isRead: true, actionUrl: '/conversations', createdAt: '2026-03-07T16:00:00Z' },
]

// ─── Mock Zones ───────────────────────────────────────────────────────────────
export const mockZones: Zone[] = [
  { id: 'zone-001', name: 'Koramangala', city: 'Bengaluru', state: 'Karnataka', boundaries: [[12.92, 77.61], [12.94, 77.61], [12.94, 77.63], [12.92, 77.63]], coordinates: [12.9352, 77.6245], propertiesCount: 42, properties: 42, avgRent: 12500, occupancyRate: 88, demandScore: 92, demandLevel: 'high', activeLeads: 34, availableBeds: 12 },
  { id: 'zone-002', name: 'HSR Layout', city: 'Bengaluru', state: 'Karnataka', boundaries: [[12.90, 77.63], [12.92, 77.63], [12.92, 77.65], [12.90, 77.65]], coordinates: [12.9081, 77.6476], propertiesCount: 38, properties: 38, avgRent: 10800, occupancyRate: 85, demandScore: 87, demandLevel: 'medium', activeLeads: 22, availableBeds: 18 },
  { id: 'zone-003', name: 'Indiranagar', city: 'Bengaluru', state: 'Karnataka', boundaries: [[12.97, 77.63], [12.99, 77.63], [12.99, 77.65], [12.97, 77.65]], coordinates: [12.9784, 77.6408], propertiesCount: 29, properties: 29, avgRent: 13200, occupancyRate: 91, demandScore: 94, demandLevel: 'high', activeLeads: 41, availableBeds: 7 },
]

// ─── Mock Matched Beds ────────────────────────────────────────────────────────
export const mockMatchedBeds: MatchedBed[] = [
  {
    bed: { id: 'bed-101', bedNumber: 'A-101', roomId: 'room-010', status: 'available', monthlyRent: 11000, deposit: 22000, features: ['AC', 'Attached Bathroom', 'Balcony'] },
    room: { id: 'room-010', roomNumber: '101', propertyId: 'prop-001', type: 'double', floor: 1, totalBeds: 2, availableBeds: 1, monthlyRent: 11000, beds: [], amenities: [], images: [] },
    property: mockProperties[0],
    propertyName: 'GreenLeaf PG Koramangala',
    roomNumber: '101',
    zone: 'Koramangala',
    amenities: ['AC', 'WiFi', 'Meals', 'Gym'],
    score: 96, matchScore: 96, distanceKm: 2.3,
    matchReasons: ['Within budget', 'Preferred location', 'Gender policy match', 'Preferred amenities'],
  },
  {
    bed: { id: 'bed-202', bedNumber: 'B-201', roomId: 'room-015', status: 'available', monthlyRent: 9500, deposit: 19000, features: ['WiFi', 'Study Table'] },
    room: { id: 'room-015', roomNumber: '201', propertyId: 'prop-003', type: 'single', floor: 2, totalBeds: 1, availableBeds: 1, monthlyRent: 9500, beds: [], amenities: [], images: [] },
    property: mockProperties[2],
    propertyName: 'Budget Nest Electronic City',
    roomNumber: '201',
    zone: 'Electronic City',
    amenities: ['WiFi', 'Laundry', 'Parking'],
    score: 82, matchScore: 82, distanceKm: 4.1,
    matchReasons: ['Within budget', 'Good transport links', 'Recently verified'],
  },
]

// ─── Mock Conversations ───────────────────────────────────────────────────────
export const mockConversations: Conversation[] = [
  {
    id: 'conv-1', guestName: 'Aarav Sharma', leadId: 'lead-001', channel: 'whatsapp',
    status: 'open', subject: 'PG Inquiry - Koramangala', lastMessage: 'What is the rent for a single room?',
    lastMessageAt: new Date(Date.now() - 3600000).toISOString(), unreadCount: 2,
    tags: ['inquiry'], createdAt: new Date(Date.now() - 86400000).toISOString(), updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'conv-2', guestName: 'Priya Singh', leadId: 'lead-002', channel: 'email',
    status: 'pending', subject: 'Girls Hostel Availability', lastMessage: 'Is there AC in the rooms?',
    lastMessageAt: new Date(Date.now() - 7200000).toISOString(), unreadCount: 1,
    tags: ['student'], createdAt: new Date(Date.now() - 172800000).toISOString(), updatedAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'conv-3', guestName: 'Rahul Mehta', leadId: 'lead-003', channel: 'in_app' as any,
    status: 'resolved', subject: 'Premium PG Query', lastMessage: 'Thanks, I will visit tomorrow.',
    lastMessageAt: new Date(Date.now() - 86400000).toISOString(), unreadCount: 0,
    tags: ['premium'], createdAt: new Date(Date.now() - 259200000).toISOString(), updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
]

export const mockMessages: Record<string, Message[]> = {
  'conv-1': [
    { id: 'msg-1', conversationId: 'conv-1', senderId: 'guest-1', senderType: 'guest', body: 'Hi, I saw your listing on the website. Is it still available?', createdAt: new Date(Date.now() - 7200000).toISOString(), readAt: new Date(Date.now() - 7000000).toISOString(), attachments: [] },
    { id: 'msg-2', conversationId: 'conv-1', senderId: 'agent-1', senderType: 'agent', body: 'Yes! We have a few beds available. What is your preferred budget and move-in date?', createdAt: new Date(Date.now() - 6900000).toISOString(), readAt: new Date(Date.now() - 6800000).toISOString(), attachments: [] },
    { id: 'msg-3', conversationId: 'conv-1', senderId: 'guest-1', senderType: 'guest', body: 'Budget is around ₹12,000. Looking to move in by April 1st.', createdAt: new Date(Date.now() - 5400000).toISOString(), readAt: null, attachments: [] },
    { id: 'msg-4', conversationId: 'conv-1', senderId: 'guest-1', senderType: 'guest', body: 'What is the rent for a single room?', createdAt: new Date(Date.now() - 3600000).toISOString(), readAt: null, attachments: [] },
  ],
  'conv-2': [
    { id: 'msg-5', conversationId: 'conv-2', senderId: 'guest-2', senderType: 'guest', body: 'Hello, I need a girls PG near Indiranagar. Do you have availability?', createdAt: new Date(Date.now() - 14400000).toISOString(), readAt: new Date(Date.now() - 14000000).toISOString(), attachments: [] },
    { id: 'msg-6', conversationId: 'conv-2', senderId: 'guest-2', senderType: 'guest', body: 'Is there AC in the rooms?', createdAt: new Date(Date.now() - 7200000).toISOString(), readAt: null, attachments: [] },
  ],
}
