import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Download, Upload, MoreVertical, Phone, Mail, Edit, Trash2, Eye } from 'lucide-react'
import { useLeads, useCreateLead, useDeleteLead } from '@/hooks/useLeads'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UserAvatar } from '@/components/ui/avatar'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { STATUS_COLORS, PRIORITY_COLORS, SOURCE_ICONS, BUDGET_LABELS, formatRelativeTime } from '@/utils'
import type { Lead, LeadStatus, LeadSource, LeadPriority, BudgetRange } from '@/types'

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'New' }, { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' }, { value: 'site_visit', label: 'Site Visit' },
  { value: 'negotiation', label: 'Negotiation' }, { value: 'converted', label: 'Converted' },
  { value: 'lost', label: 'Lost' },
]

function AddLeadDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createLead = useCreateLead()
  const [form, setForm] = useState({
    name: '', email: '', phone: '', source: 'website' as LeadSource,
    priority: 'medium' as LeadPriority, budget: '5k_10k' as BudgetRange,
    moveInDate: '', notes: '', preferredLocation: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await createLead.mutateAsync({
      ...form,
      preferredLocation: form.preferredLocation.split(',').map((s) => s.trim()).filter(Boolean),
      preferredGender: 'unisex',
    })
    onClose()
    setForm({ name: '', email: '', phone: '', source: 'website', priority: 'medium', budget: '5k_10k', moveInDate: '', notes: '', preferredLocation: '' })
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Full Name *</label>
              <Input required placeholder="Aarav Sharma" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Phone *</label>
              <Input required placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Email</label>
            <Input type="email" placeholder="aarav@gmail.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Source</label>
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v as LeadSource })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['website', 'referral', 'social', 'walk_in', 'call', 'whatsapp', 'portal'].map((s) => (
                    <SelectItem key={s} value={s}>{SOURCE_ICONS[s]} {s.replace('_', ' ')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Priority</label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as LeadPriority })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['low', 'medium', 'high', 'urgent'].map((p) => (
                    <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Budget</label>
              <Select value={form.budget} onValueChange={(v) => setForm({ ...form, budget: v as BudgetRange })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(BUDGET_LABELS).map(([v, l]) => (
                    <SelectItem key={v} value={v}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Move-in Date</label>
              <Input type="date" value={form.moveInDate} onChange={(e) => setForm({ ...form, moveInDate: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Preferred Areas</label>
              <Input placeholder="Koramangala, HSR" value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Notes</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              rows={3}
              placeholder="Any additional notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={createLead.isPending}>Create Lead</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function LeadsPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showAddDialog, setShowAddDialog] = useState(false)
  const deleteLead = useDeleteLead()

  const { data: leadsRes, isLoading } = useLeads({
    search: search || undefined,
    status: statusFilter !== 'all' ? (statusFilter as LeadStatus) : undefined,
  })
  const leads = leadsRes?.data || []

  const statusCounts = leads.reduce(
    (acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc },
    {} as Record<string, number>,
  )

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{leads.length} total leads</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4" /> Import CSV
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button onClick={() => setShowAddDialog(true)} size="sm">
            <Plus className="h-4 w-4" /> Add Lead
          </Button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {[{ value: 'all', label: 'All', count: leads.length }, ...STATUS_OPTIONS.map((s) => ({ ...s, count: statusCounts[s.value] || 0 }))].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
              statusFilter === tab.value
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
            }`}
          >
            {tab.label}
            <span className={`text-xs rounded-full px-1.5 py-0.5 ${statusFilter === tab.value ? 'bg-white/20' : 'bg-background'}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" size="sm"><Filter className="h-4 w-4" /> Filters</Button>
      </div>

      {/* Leads Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-0">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 border-b border-border">
                  <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded animate-pulse w-32" />
                    <div className="h-3 bg-muted rounded animate-pulse w-48" />
                  </div>
                  <div className="h-6 bg-muted rounded-full animate-pulse w-16" />
                </div>
              ))}
            </div>
          ) : leads.length === 0 ? (
            <div className="text-center py-16">
              <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No leads found</p>
              <p className="text-sm text-muted-foreground/60 mt-1">Try adjusting your filters or add a new lead</p>
              <Button className="mt-4" onClick={() => setShowAddDialog(true)}><Plus className="h-4 w-4" /> Add Lead</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {['Lead', 'Contact', 'Source', 'Budget', 'Status', 'Priority', 'Added', 'Actions'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead, i) => (
                    <motion.tr
                      key={lead.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-border hover:bg-muted/30 transition-colors group"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={lead.name} size="sm" />
                          <div>
                            <p className="text-sm font-semibold">{lead.name}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[120px]">{lead.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                            <Phone className="h-3 w-3" />{lead.phone}
                          </a>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm">{SOURCE_ICONS[lead.source]} {lead.source.replace('_', ' ')}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground">{BUDGET_LABELS[lead.budget]}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLORS[lead.status]}`}>
                          {lead.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${PRIORITY_COLORS[lead.priority]}`}>
                          {lead.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">{formatRelativeTime(lead.createdAt)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem><Eye className="h-4 w-4" /> View Details</DropdownMenuItem>
                            <DropdownMenuItem><Edit className="h-4 w-4" /> Edit Lead</DropdownMenuItem>
                            <DropdownMenuItem><Phone className="h-4 w-4" /> Call</DropdownMenuItem>
                            <DropdownMenuItem><Mail className="h-4 w-4" /> Send Email</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => deleteLead.mutate(lead.id)}
                            >
                              <Trash2 className="h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <AddLeadDialog open={showAddDialog} onClose={() => setShowAddDialog(false)} />
    </div>
  )
}
