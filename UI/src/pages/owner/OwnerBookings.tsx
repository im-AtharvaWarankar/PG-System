import { useState } from 'react'
import { CreditCard, Download, CheckCircle, XCircle, Eye } from 'lucide-react'
import { motion } from 'framer-motion'
import { useBookings } from '@/hooks/useBookings'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { formatDate, formatCurrency, STATUS_COLORS } from '@/utils'
import type { BookingStatus } from '@/types'

export default function OwnerBookings() {
  const [tab, setTab] = useState('all')
  const { data: bookingsRes, isLoading } = useBookings({ status: tab !== 'all' ? (tab as BookingStatus) : undefined })
  const bookings = bookingsRes?.data || []

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bookings</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage tenant bookings across your properties</p>
        </div>
        <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Export</Button>
      </div>

      {/* Quick totals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: bookings.length, color: 'text-foreground' },
          { label: 'Active', value: bookings.filter((b) => b.status === 'active').length, color: 'text-emerald-600' },
          { label: 'Pending', value: bookings.filter((b) => b.status === 'pending').length, color: 'text-amber-600' },
          { label: 'Cancelled', value: bookings.filter((b) => b.status === 'cancelled').length, color: 'text-rose-600' },
        ].map((s) => (
          <div key={s.label} className="bg-muted/50 rounded-2xl p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div>{[...Array(3)].map((_, i) => <div key={i} className="h-16 border-b bg-muted/20 animate-pulse" />)}</div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-16">
                  <CreditCard className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">No bookings found</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {bookings.map((booking, i) => {
                    const paidPct = Math.round((booking.paidAmount / booking.totalAmount) * 100)
                    return (
                      <motion.div key={booking.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                        className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm text-primary">{booking.bookingNumber}</p>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${STATUS_COLORS[booking.status]}`}>{booking.status}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">Check-in: {formatDate(booking.checkIn)} · {booking.duration} months</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold">{formatCurrency(booking.monthlyRent)}/mo</p>
                          <p className="text-xs text-muted-foreground">Deposit: {formatCurrency(booking.deposit)}</p>
                        </div>
                        <div className="w-24 shrink-0">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Paid</span>
                            <span className="font-semibold">{paidPct}%</span>
                          </div>
                          <Progress value={paidPct} className="h-1.5" indicatorClassName={paidPct === 100 ? 'bg-emerald-500' : 'bg-amber-500'} />
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                          {booking.status === 'pending' && (
                            <>
                              <Button variant="ghost" size="icon"><CheckCircle className="h-4 w-4 text-emerald-500" /></Button>
                              <Button variant="ghost" size="icon"><XCircle className="h-4 w-4 text-rose-500" /></Button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
