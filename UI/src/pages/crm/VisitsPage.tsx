import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, MapPin, Plus, CheckCircle2, XCircle, AlertCircle, RotateCcw } from 'lucide-react'
import { useVisits } from '@/hooks/useVisits'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { UserAvatar } from '@/components/ui/avatar'
import { formatDate, formatRelativeTime, STATUS_COLORS } from '@/utils'
import type { VisitStatus } from '@/types'

const STATUS_ICONS: Record<VisitStatus, React.ComponentType<{ className?: string }>> = {
  scheduled: AlertCircle,
  completed: CheckCircle2,
  cancelled: XCircle,
  rescheduled: RotateCcw,
  no_show: XCircle,
}

export default function VisitsPage() {
  const [activeTab, setActiveTab] = useState('all')
  const { data: visitsRes, isLoading } = useVisits()
  const visits = visitsRes?.data || []

  const filtered = activeTab === 'all' ? visits : visits.filter((v) => v.status === activeTab)

  const stats = [
    { label: 'Total', count: visits.length, color: 'text-brand-600', bg: 'bg-brand-50 dark:bg-brand-950/20' },
    { label: 'Scheduled', count: visits.filter((v) => v.status === 'scheduled').length, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/20' },
    { label: 'Completed', count: visits.filter((v) => v.status === 'completed').length, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
    { label: 'Cancelled', count: visits.filter((v) => v.status === 'cancelled').length, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-950/20' },
  ]

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Visits</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Schedule and track property visits</p>
        </div>
        <Button size="sm"><Plus className="h-4 w-4" /> Schedule Visit</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`flex items-center gap-3 p-4 rounded-2xl border border-border ${stat.bg}`}>
            <Calendar className={`h-5 w-5 ${stat.color}`} />
            <div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs + List */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Visits</TabsTrigger>
          <TabsTrigger value="scheduled">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Calendar className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No visits found</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filtered.map((visit, i) => {
                const StatusIcon = STATUS_ICONS[visit.status]
                return (
                  <motion.div
                    key={visit.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Card className="hover:shadow-md transition-all">
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-2xl flex-shrink-0 ${STATUS_COLORS[visit.status]}`}>
                            <StatusIcon className="h-5 w-5" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-semibold">Visit #{visit.id.slice(-3)}</p>
                                <p className="text-sm text-muted-foreground mt-0.5">Lead ID: {visit.leadId}</p>
                              </div>
                              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0 ${STATUS_COLORS[visit.status]}`}>
                                {visit.status.replace('_', ' ')}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5" />
                                {formatDate(visit.scheduledAt, 'dd MMM yyyy')}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" />
                                {formatDate(visit.scheduledAt, 'hh:mm a')} · {visit.duration}min
                              </span>
                              <span className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5" />
                                Property #{visit.propertyId.slice(-3)}
                              </span>
                            </div>

                            {visit.notes && (
                              <p className="mt-2 text-sm text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">{visit.notes}</p>
                            )}
                            {visit.feedback && (
                              <div className="mt-2 flex items-start gap-2">
                                <span className="text-xs font-semibold text-muted-foreground">Feedback:</span>
                                <p className="text-xs text-muted-foreground">{visit.feedback}</p>
                                {visit.rating && (
                                  <div className="flex items-center gap-1 ml-auto">
                                    {[...Array(5)].map((_, i) => (
                                      <span key={i} className={`text-xs ${i < visit.rating! ? 'text-amber-400' : 'text-muted'}`}>★</span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-1.5 flex-shrink-0">
                            {visit.status === 'scheduled' && (
                              <>
                                <Button size="sm" variant="outline">Reschedule</Button>
                                <Button size="sm" variant="ghost" className="text-rose-500">Cancel</Button>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
