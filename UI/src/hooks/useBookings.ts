import { useQuery } from '@tanstack/react-query'
import { bookingsApi } from '@/services/api'
import { mockBookings } from '@/services/mockData'
import type { BookingFilters, PaginationParams } from '@/types'

const MOCK_MODE = true

export function useBookings(filters?: BookingFilters & PaginationParams) {
  return useQuery({
    queryKey: ['bookings', filters],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 400))
        let bookings = [...mockBookings]
        if (filters?.status) bookings = bookings.filter((b) => b.status === filters.status)
        return { success: true, data: bookings, message: 'OK' }
      }
      return bookingsApi.getBookings(filters)
    },
    staleTime: 1000 * 60 * 2,
  })
}
