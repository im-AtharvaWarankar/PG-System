import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import DashboardLayout from '@/layouts/DashboardLayout'
import OwnerLayout from '@/layouts/OwnerLayout'
import { useAuthStore } from '@/store/authStore'

// ─── Lazy loaded pages ────────────────────────────────────────────────────────
// Auth
const AuthPage = lazy(() => import('@/pages/auth/AuthPage'))

// CRM
const DashboardPage = lazy(() => import('@/pages/crm/DashboardPage'))
const LeadsPage = lazy(() => import('@/pages/crm/LeadsPage'))
const PipelinePage = lazy(() => import('@/pages/crm/PipelinePage'))
const VisitsPage = lazy(() => import('@/pages/crm/VisitsPage'))
const BookingsPage = lazy(() => import('@/pages/crm/BookingsPage'))
const ConversationsPage = lazy(() => import('@/pages/crm/ConversationsPage'))
const AnalyticsPage = lazy(() => import('@/pages/crm/AnalyticsPage'))
const InventoryPage = lazy(() => import('@/pages/crm/InventoryPage'))
const ZonesPage = lazy(() => import('@/pages/crm/ZonesPage'))
const MatchingPage = lazy(() => import('@/pages/crm/MatchingPage'))
const EffortPage = lazy(() => import('@/pages/crm/EffortPage'))

// Owner portal
const OwnerDashboard = lazy(() => import('@/pages/owner/OwnerDashboard'))
const OwnerProperties = lazy(() => import('@/pages/owner/OwnerProperties'))
const OwnerBookings = lazy(() => import('@/pages/owner/OwnerBookings'))
const OwnerAnalytics = lazy(() => import('@/pages/owner/OwnerAnalytics'))

// Public
const LandingPage = lazy(() => import('@/pages/public/LandingPage'))
const ExplorePage = lazy(() => import('@/pages/public/ExplorePage'))
const PropertyDetailPage = lazy(() => import('@/pages/public/PropertyDetailPage'))
const CapturePage = lazy(() => import('@/pages/public/CapturePage'))

// ─── Loading fallback ─────────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="h-full flex items-center justify-center min-h-[200px]">
      <div className="h-8 w-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

// ─── Protected route ─────────────────────────────────────────────────────────
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore()
  if (!token) return <Navigate to="/auth" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/property/:id" element={<PropertyDetailPage />} />
        <Route path="/capture" element={<CapturePage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* CRM routes — protected */}
        <Route
          element={
            <RequireAuth>
              <DashboardLayout><Outlet /></DashboardLayout>
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/pipeline" element={<PipelinePage />} />
          <Route path="/visits" element={<VisitsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/conversations" element={<ConversationsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/zones" element={<ZonesPage />} />
          <Route path="/matching" element={<MatchingPage />} />
          <Route path="/effort" element={<EffortPage />} />
        </Route>

        {/* Owner portal — protected */}
        <Route
          element={
            <RequireAuth>
              <OwnerLayout><Outlet /></OwnerLayout>
            </RequireAuth>
          }
        >
          <Route path="/owner" element={<OwnerDashboard />} />
          <Route path="/owner/properties" element={<OwnerProperties />} />
          <Route path="/owner/bookings" element={<OwnerBookings />} />
          <Route path="/owner/analytics" element={<OwnerAnalytics />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
