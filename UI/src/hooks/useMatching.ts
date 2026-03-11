import { useQuery } from '@tanstack/react-query'
import { matchingApi } from '@/services/api'
import { mockMatchedBeds } from '@/services/mockData'
import type { MatchingCriteria } from '@/types'

const MOCK_MODE = true

export function useMatching(criteria: Partial<MatchingCriteria>, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['matching', criteria],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 600))
        // Filter mock results based on criteria
        let results = [...mockMatchedBeds]
        if (criteria.maxBudget) {
          results = results.filter((m) => m.bed.monthlyRent <= criteria.maxBudget!)
        }
        if (criteria.preferredArea) {
          results = results.filter((m) =>
            m.propertyName.toLowerCase().includes(criteria.preferredArea!.toLowerCase()) ||
            m.zone?.toLowerCase().includes(criteria.preferredArea!.toLowerCase())
          )
        }
        // Sort by score descending
        results.sort((a, b) => b.score - a.score)
        return { data: results }
      }
      return matchingApi.search(criteria as MatchingCriteria)
    },
    enabled: options?.enabled ?? true,
  })
}
