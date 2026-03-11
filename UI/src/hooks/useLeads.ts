import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { leadsApi } from '@/services/api'
import { mockLeads } from '@/services/mockData'
import type { Lead, LeadFilters, PaginationParams } from '@/types'
import { toast } from 'sonner'

const MOCK_MODE = true

export function useLeads(filters?: LeadFilters & PaginationParams) {
  return useQuery({
    queryKey: ['leads', filters],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 400))
        let leads = [...mockLeads]
        if (filters?.status) leads = leads.filter((l) => l.status === filters.status)
        if (filters?.source) leads = leads.filter((l) => l.source === filters.source)
        if (filters?.priority) leads = leads.filter((l) => l.priority === filters.priority)
        if (filters?.search) {
          const s = filters.search.toLowerCase()
          leads = leads.filter((l) => l.name.toLowerCase().includes(s) || l.email.toLowerCase().includes(s) || l.phone.includes(s))
        }
        return { success: true, data: leads, message: 'OK' }
      }
      return leadsApi.getLeads(filters)
    },
    staleTime: 1000 * 60 * 2,
  })
}

export function useLead(id: string) {
  return useQuery({
    queryKey: ['lead', id],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 200))
        const lead = mockLeads.find((l) => l.id === id)
        if (!lead) throw new Error('Lead not found')
        return { success: true, data: lead, message: 'OK' }
      }
      return leadsApi.getLead(id)
    },
    enabled: !!id,
  })
}

export function useCreateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Lead>) => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 600))
        const newLead: Lead = {
          id: `lead-${Date.now()}`, name: data.name || '', email: data.email || '',
          phone: data.phone || '', source: data.source || 'website', status: 'new',
          priority: data.priority || 'medium', assignedAgentId: data.assignedAgentId || 'agent-001',
          budget: data.budget || '5k_10k', preferredLocation: data.preferredLocation || [],
          preferredGender: data.preferredGender || 'unisex', moveInDate: data.moveInDate || '',
          notes: data.notes || '', tags: data.tags || [], activities: [],
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        }
        mockLeads.unshift(newLead)
        return { success: true, data: newLead, message: 'Lead created' }
      }
      return leadsApi.createLead(data)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] })
      toast.success('Lead created successfully')
    },
    onError: () => toast.error('Failed to create lead'),
  })
}

export function useUpdateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Lead> }) => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 400))
        const idx = mockLeads.findIndex((l) => l.id === id)
        if (idx !== -1) mockLeads[idx] = { ...mockLeads[idx], ...data, updatedAt: new Date().toISOString() }
        return { success: true, data: mockLeads[idx], message: 'Lead updated' }
      }
      return leadsApi.updateLead(id, data)
    },
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['lead', variables.id] })
      toast.success('Lead updated')
    },
    onError: () => toast.error('Failed to update lead'),
  })
}

export function useDeleteLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 300))
        const idx = mockLeads.findIndex((l) => l.id === id)
        if (idx !== -1) mockLeads.splice(idx, 1)
        return { success: true, data: null, message: 'Deleted' }
      }
      return leadsApi.deleteLead(id)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] })
      toast.success('Lead deleted')
    },
    onError: () => toast.error('Failed to delete lead'),
  })
}
