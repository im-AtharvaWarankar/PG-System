import { useQuery } from '@tanstack/react-query'
import { visitsApi } from '@/services/api'
import { mockVisits } from '@/services/mockData'

const MOCK_MODE = true

export function useVisits(params?: { agentId?: string; status?: string; dateFrom?: string; dateTo?: string }) {
  return useQuery({
    queryKey: ['visits', params],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 400))
        let visits = [...mockVisits]
        if (params?.status) visits = visits.filter((v) => v.status === params.status)
        return { success: true, data: visits, message: 'OK' }
      }
      return visitsApi.getVisits(params)
    },
    staleTime: 1000 * 60 * 2,
  })
}
