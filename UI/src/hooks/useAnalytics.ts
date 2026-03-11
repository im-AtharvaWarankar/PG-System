import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/services/api'
import { mockAnalytics } from '@/services/mockData'

const MOCK_MODE = true

export function useAnalytics(period: '7d' | '30d' | '90d' | '1y' = '30d') {
  return useQuery({
    queryKey: ['analytics', 'dashboard', period],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 500))
        // Flatten to a shape AnalyticsPage can use
        const data = {
          totalLeads: mockAnalytics.leads.total,
          conversions: mockAnalytics.leads.converted,
          revenue: mockAnalytics.bookings.revenue,
          activeBookings: mockAnalytics.bookings.thisMonth,
          leadTrend: mockAnalytics.leads.trend.map((t) => ({ date: t.date, value: t.count })),
          revenueTrend: mockAnalytics.bookings.trend.map((t) => ({ date: t.date, value: t.revenue })),
          sourceBreakdown: Object.entries(mockAnalytics.leads.bySource).map(([name, value]) => ({ name, value })),
          inventoryStats: {
            totalBeds: mockAnalytics.inventory.totalBeds,
            occupiedBeds: mockAnalytics.inventory.occupiedBeds,
            availableBeds: mockAnalytics.inventory.availableBeds,
            maintenanceBeds: mockAnalytics.inventory.totalBeds - mockAnalytics.inventory.occupiedBeds - mockAnalytics.inventory.availableBeds,
          },
          agentPerformance: [
            { name: 'Ankit Raj', leadsHandled: 18, conversions: 5, conversionRate: 28, revenue: 520000, avgResponseTime: 1.2 },
            { name: 'Meera Singh', leadsHandled: 14, conversions: 4, conversionRate: 29, revenue: 410000, avgResponseTime: 0.9 },
            { name: 'Rohan Gupta', leadsHandled: 10, conversions: 2, conversionRate: 20, revenue: 200000, avgResponseTime: 2.1 },
          ],
        }
        return { success: true, data, message: 'OK' }
      }
      return analyticsApi.getDashboardData()
    },
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 10,
  })
}

export function useLeadAnalytics(period: '7d' | '30d' | '90d' | '1y' = '30d') {
  return useQuery({
    queryKey: ['analytics', 'leads', period],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 400))
        const pipelineData = Object.entries(mockAnalytics.leads.byStatus).map(([stage, count]) => ({ stage, count }))
        return { success: true, data: { ...mockAnalytics.leads, pipelineData }, message: 'OK' }
      }
      return analyticsApi.getLeadAnalytics(period)
    },
    staleTime: 1000 * 60 * 5,
  })
}
