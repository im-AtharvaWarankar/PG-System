import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  DndContext, DragEndEvent, DragOverEvent, DragStartEvent, closestCorners,
  DragOverlay, useDraggable, useDroppable, MouseSensor, TouchSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus, MoreHorizontal, Phone, Calendar, ChevronDown } from 'lucide-react'
import { useLeads, useUpdateLead } from '@/hooks/useLeads'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/ui/avatar'
import { STATUS_COLORS, PRIORITY_COLORS, BUDGET_LABELS, formatRelativeTime, formatNumber } from '@/utils'
import type { Lead, LeadStatus } from '@/types'
import { cn } from '@/utils'

interface Column {
  id: LeadStatus
  label: string
  color: string
  bgColor: string
}

const COLUMNS: Column[] = [
  { id: 'new', label: 'New', color: 'text-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-950/20' },
  { id: 'contacted', label: 'Contacted', color: 'text-amber-600', bgColor: 'bg-amber-50 dark:bg-amber-950/20' },
  { id: 'qualified', label: 'Qualified', color: 'text-violet-600', bgColor: 'bg-violet-50 dark:bg-violet-950/20' },
  { id: 'site_visit', label: 'Site Visit', color: 'text-cyan-600', bgColor: 'bg-cyan-50 dark:bg-cyan-950/20' },
  { id: 'negotiation', label: 'Negotiation', color: 'text-orange-600', bgColor: 'bg-orange-50 dark:bg-orange-950/20' },
  { id: 'converted', label: 'Converted', color: 'text-emerald-600', bgColor: 'bg-emerald-50 dark:bg-emerald-950/20' },
]

const COLUMN_BORDER_COLORS: Record<string, string> = {
  new: 'border-t-blue-400',
  contacted: 'border-t-amber-400',
  qualified: 'border-t-violet-400',
  site_visit: 'border-t-cyan-400',
  negotiation: 'border-t-orange-400',
  converted: 'border-t-emerald-400',
}

function LeadCard({ lead, isDragging }: { lead: Lead; isDragging?: boolean }) {
  return (
    <motion.div
      layout
      className={cn(
        'kanban-card select-none',
        isDragging && 'opacity-50 rotate-2 scale-105 shadow-xl',
      )}
    >
      {/* Priority indicator */}
      <div className={`absolute top-0 right-0 w-2 h-2 rounded-full m-2 ${lead.priority === 'urgent' ? 'bg-rose-500' : lead.priority === 'high' ? 'bg-amber-500' : 'bg-gray-300'}`} />

      <div className="flex items-start gap-2.5">
        <UserAvatar name={lead.name} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{lead.name}</p>
          <p className="text-xs text-muted-foreground">{lead.preferredLocation[0] || 'No location'}</p>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
        <span className="text-xs px-2 py-0.5 rounded-full bg-muted font-medium">
          {BUDGET_LABELS[lead.budget]}
        </span>
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${PRIORITY_COLORS[lead.priority]}`}>
          {lead.priority}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Phone className="h-3 w-3" />
            {lead.source}
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground">{formatRelativeTime(lead.updatedAt)}</span>
      </div>
    </motion.div>
  )
}

function DraggableLeadCard({ lead }: { lead: Lead }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: lead.id, data: { lead } })
  return (
    <div ref={setNodeRef} {...listeners} {...attributes}>
      <LeadCard lead={lead} isDragging={isDragging} />
    </div>
  )
}

function KanbanColumn({ column, leads, isOver }: { column: Column; leads: Lead[]; isOver: boolean }) {
  const { setNodeRef } = useDroppable({ id: column.id })
  const totalBudget = leads.reduce((sum, l) => {
    const budgetMap: Record<string, number> = { below_5k: 4000, '5k_10k': 7500, '10k_15k': 12500, '15k_20k': 17500, '20k_plus': 25000 }
    return sum + (budgetMap[l.budget] || 0)
  }, 0)

  return (
    <div className={cn('flex flex-col flex-shrink-0 w-72 rounded-2xl border-2 border-t-4 border-border transition-all duration-200', COLUMN_BORDER_COLORS[column.id], isOver && 'ring-2 ring-primary/30 border-primary/30')}>
      {/* Column Header */}
      <div className={cn('px-4 py-3 rounded-t-xl', column.bgColor)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn('text-sm font-bold', column.color)}>{column.label}</span>
            <span className="text-xs bg-white/70 dark:bg-black/30 rounded-full px-2 py-0.5 font-bold text-foreground">
              {leads.length}
            </span>
          </div>
          <Button variant="ghost" size="icon-sm">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </Button>
        </div>
        {totalBudget > 0 && (
          <p className={cn('text-xs mt-1 font-medium', column.color)}>
            ~₹{formatNumber(totalBudget)} pipeline
          </p>
        )}
      </div>

      {/* Cards */}
      <div ref={setNodeRef} className={cn('flex-1 p-2 space-y-2 min-h-[120px] transition-colors', isOver && 'bg-primary/5')}>
        <SortableContext items={leads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map((lead) => (
            <DraggableLeadCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>
        {leads.length === 0 && (
          <div className={cn('h-20 rounded-xl border-2 border-dashed border-border flex items-center justify-center text-xs text-muted-foreground/50', isOver && 'border-primary/30 text-primary/50')}>
            Drop lead here
          </div>
        )}
      </div>

      <div className="p-2 border-t border-border">
        <Button variant="ghost" size="sm" className="w-full text-muted-foreground justify-start">
          <Plus className="h-3.5 w-3.5" /> Add lead
        </Button>
      </div>
    </div>
  )
}

export default function PipelinePage() {
  const { data: leadsRes } = useLeads()
  const updateLead = useUpdateLead()
  const leads = leadsRes?.data || []
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null)
  const [overColumnId, setOverColumnId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } }),
  )

  const getColumnLeads = useCallback(
    (status: LeadStatus) => leads.filter((l) => l.status === status),
    [leads],
  )

  const activeLead = activeLeadId ? leads.find((l) => l.id === activeLeadId) : null

  const handleDragStart = (event: DragStartEvent) => {
    setActiveLeadId(event.active.id as string)
  }

  const handleDragOver = (event: DragOverEvent) => {
    setOverColumnId(event.over?.id as string || null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveLeadId(null)
    setOverColumnId(null)

    if (!over) return
    const overId = over.id as string
    const validStatuses = COLUMNS.map((c) => c.id as string)
    if (validStatuses.includes(overId)) {
      const lead = leads.find((l) => l.id === active.id)
      if (lead && lead.status !== overId) {
        updateLead.mutate({ id: lead.id, data: { status: overId as LeadStatus } })
      }
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-5 border-b border-border flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold">Pipeline</h1>
          <p className="text-muted-foreground text-sm">{leads.length} leads across {COLUMNS.length} stages</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm"><ChevronDown className="h-4 w-4" /> Filter</Button>
          <Button size="sm"><Plus className="h-4 w-4" /> Add Lead</Button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 min-w-max pb-4">
            {COLUMNS.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                leads={getColumnLeads(column.id)}
                isOver={overColumnId === column.id}
              />
            ))}
          </div>

          <DragOverlay>
            {activeLead && <LeadCard lead={activeLead} />}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  )
}
