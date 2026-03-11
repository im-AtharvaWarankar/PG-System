import { useQuery } from '@tanstack/react-query'
import { zonesApi } from '@/services/api'
import { mockZones } from '@/services/mockData'

const MOCK_MODE = true

export function useZones() {
  return useQuery({
    queryKey: ['zones'],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 300))
        return { data: mockZones, meta: { total: mockZones.length, page: 1, limit: 50 } }
      }
      return zonesApi.list()
    },
    staleTime: 5 * 60 * 1000,
  })
}
