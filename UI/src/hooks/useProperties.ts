import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { propertiesApi } from '@/services/api'
import { mockProperties } from '@/services/mockData'
import type { PropertyFilters, PaginationParams } from '@/types'

const MOCK_MODE = true

export function useProperties(filters?: PropertyFilters & PaginationParams) {
  return useQuery({
    queryKey: ['properties', filters],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 400))
        let props = [...mockProperties]
        if (filters?.type) props = props.filter((p) => p.type === filters.type)
        if (filters?.genderPolicy) props = props.filter((p) => p.genderPolicy === filters.genderPolicy)
        if (filters?.search) {
          const s = filters.search.toLowerCase()
          props = props.filter((p) => p.name.toLowerCase().includes(s) || p.address.locality.toLowerCase().includes(s))
        }
        return { success: true, data: props, message: 'OK' }
      }
      return propertiesApi.getProperties(filters)
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 300))
        const property = mockProperties.find((p) => p.id === id)
        if (!property) throw new Error('Property not found')
        return { success: true, data: property, message: 'OK' }
      }
      return propertiesApi.getProperty(id)
    },
    enabled: !!id,
  })
}

export function useDeleteProperty() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => propertiesApi.deleteProperty(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['properties'] }),
  })
}
