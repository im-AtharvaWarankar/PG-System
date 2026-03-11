import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Send, Paperclip, MoreVertical, Phone, Video, Circle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { UserAvatar } from '@/components/ui/avatar'
import { formatRelativeTime } from '@/utils'
import { useConversations, useConversationMessages, useSendMessage } from '@/hooks/useConversations'
import type { Conversation } from '@/types'

export default function ConversationsPage() {
  const [selected, setSelected] = useState<string | null>('conv-1')
  const [messageText, setMessageText] = useState('')
  const [search, setSearch] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: convsRes } = useConversations()
  const conversations: Conversation[] = convsRes?.data || []
  const { data: msgsRes } = useConversationMessages(selected || '')
  const messages = msgsRes?.data || []
  const sendMsg = useSendMessage()

  const selectedConv = conversations.find((c) => c.id === selected)

  const filtered = search
    ? conversations.filter((c) => c.guestName?.toLowerCase().includes(search.toLowerCase()))
    : conversations

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!messageText.trim() || !selected) return
    sendMsg.mutate({ conversationId: selected, body: messageText })
    setMessageText('')
  }

  const channelColor: Record<string, string> = {
    whatsapp: 'bg-emerald-100 text-emerald-700',
    email: 'bg-blue-100 text-blue-700',
    phone: 'bg-violet-100 text-violet-700',
    in_app: 'bg-amber-100 text-amber-700',
  }

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 border-r border-border flex flex-col bg-background">
        <div className="p-4 border-b border-border">
          <h1 className="text-lg font-bold mb-3">Conversations</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 h-9" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {filtered.map((conv) => (
            <motion.div
              key={conv.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelected(conv.id)}
              className={`flex items-start gap-3 p-4 border-b border-border cursor-pointer transition-colors ${selected === conv.id ? 'bg-brand-50 dark:bg-brand-900/20' : 'hover:bg-muted/50'}`}
            >
              <UserAvatar name={conv.guestName || 'Unknown'} size="sm" className="mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold truncate">{conv.guestName || 'Unknown'}</p>
                  <span className="text-xs text-muted-foreground shrink-0 ml-2">
                    {conv.lastMessageAt ? formatRelativeTime(conv.lastMessageAt) : ''}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {conv.lastMessage || 'No messages yet'}
                </p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${channelColor[conv.channel] || 'bg-muted'}`}>
                    {conv.channel}
                  </span>
                  {(conv.unreadCount || 0) > 0 && (
                    <span className="text-[10px] font-bold bg-brand-500 text-white px-1.5 py-0.5 rounded-full">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="p-8 text-center text-muted-foreground text-sm">No conversations found</div>
          )}
        </ScrollArea>
      </div>

      {/* Chat area */}
      {selectedConv ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-background">
            <div className="flex items-center gap-3">
              <UserAvatar name={selectedConv.guestName || 'Unknown'} size="sm" />
              <div>
                <p className="text-sm font-semibold">{selectedConv.guestName || 'Unknown'}</p>
                <div className="flex items-center gap-1 text-xs text-emerald-500 font-medium">
                  <Circle className="h-2 w-2 fill-emerald-500" /> Online
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon"><Phone className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon"><Video className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-5">
            <AnimatePresence initial={false}>
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No messages yet</div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => {
                    const isAgent = msg.senderType === 'agent' || msg.senderType === 'system'
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${
                          isAgent
                            ? 'bg-brand-500 text-white rounded-br-sm'
                            : 'bg-muted text-foreground rounded-bl-sm'
                        }`}>
                          <p>{msg.body}</p>
                          <p className={`text-[10px] mt-1 ${isAgent ? 'text-white/60' : 'text-muted-foreground'}`}>
                            {formatRelativeTime(msg.createdAt)}
                          </p>
                        </div>
                      </motion.div>
                    )
                  })}
                  <div ref={bottomRef} />
                </div>
              )}
            </AnimatePresence>
          </ScrollArea>

          {/* Message input */}
          <div className="p-4 border-t border-border bg-background">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon"><Paperclip className="h-4 w-4" /></Button>
              <Input
                className="flex-1"
                placeholder="Type a message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              />
              <Button size="sm" onClick={handleSend} disabled={!messageText.trim() || sendMsg.isPending}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          Select a conversation to start chatting
        </div>
      )}
    </div>
  )
}
