import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { conversationsApi } from '@/services/api'
import { mockConversations, mockMessages } from '@/services/mockData'
import type { ConversationFilters } from '@/types'

const MOCK_MODE = true

export function useConversations(filters?: ConversationFilters) {
  return useQuery({
    queryKey: ['conversations', filters],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 300))
        return { data: mockConversations, meta: { total: mockConversations.length, page: 1, limit: 20 } }
      }
      return conversationsApi.list(filters)
    },
  })
}

export function useConversationMessages(conversationId: string) {
  return useQuery({
    queryKey: ['conversations', conversationId, 'messages'],
    queryFn: async () => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 200))
        return { data: mockMessages[conversationId] || [] }
      }
      return conversationsApi.getMessages(conversationId)
    },
    enabled: !!conversationId,
  })
}

export function useSendMessage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ conversationId, body }: { conversationId: string; body: string }) => {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 150))
        const msg = {
          id: `msg-${Date.now()}`,
          conversationId,
          body,
          senderType: 'agent' as const,
          senderId: 'agent-1',
          createdAt: new Date().toISOString(),
          readAt: null,
          attachments: [],
        }
        if (!mockMessages[conversationId]) mockMessages[conversationId] = []
        mockMessages[conversationId].push(msg)
        return { data: msg }
      }
      return conversationsApi.sendMessage(conversationId, body)
    },
    onSuccess: (_, { conversationId }) => {
      qc.invalidateQueries({ queryKey: ['conversations', conversationId, 'messages'] })
    },
  })
}
