import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Download, Eye, CheckCircle, XCircle, CreditCard, MoreVertical } from 'lucide-react'
import { useBookings } from '@/hooks/useBookings'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { formatDate, formatCurrency, STATUS_COLORS } from '@/utils'
import type { BookingStatus } from '@/types'
import { Progress } from '@/components/ui/progress'

export default function BookingsPage() {
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const { data: bookingsRes, isLoading } = useBookings({ status: activeTab !== 'all' ? (activeTab as BookingStatus) : undefined })
  const bookings = bookingsRes?.data || []

  const filtered = search
    ? bookings.filter((b) => b.bookingNumber.toLowerCase().includes(search.toLowerCase()))
    : bookings

  const totalRevenue = bookings.reduce((s, b) => s + b.paidAmount, 0)
  const pendingAmount = bookings.reduce((s, b) => s + (b.totalAmount - b.paidAmount), 0)

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bookings</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{bookings.length} total bookings</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Export</Button>
          <Button size="sm">+ New Booking</Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-brand-500 to-violet-500 rounded-2xl p-5 text-white">
          <p className="text-sm font-medium text-white/80">Total Collected</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-gradient-to-br from-amber-400 to-rose-500 rounded-2xl p-5 text-white">
          <p className="text-sm font-medium text-white/80">Pending Amount</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(pendingAmount)}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl p-5 text-white">
          <p className="text-sm font-medium text-white/80">Active Bookings</p>
          <p className="text-2xl font-bold mt-1">{bookings.filter((b) => b.status === 'active').length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search booking #..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" size="sm"><Filter className="h-4 w-4" /> Filter</Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="space-y-0">{[...Array(3)].map((_, i) => <div key={i} className="h-20 border-b border-border bg-muted/20 animate-pulse" />)}</div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <CreditCard className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">No bookings found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        {['Booking #', 'Property', 'Check In', 'Duration', 'Rent', 'Payment', 'Status', 'Actions'].map((h) => (
                          <th key={h} className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((booking, i) => {
                        const paidPct = Math.round((booking.paidAmount / booking.totalAmount) * 100)
                        return (
                          <motion.tr
                            key={booking.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.04 }}
                            className="border-b border-border hover:bg-muted/30 transition-colors group"
                          >
                            <td className="px-4 py-3">
                              <p className="text-sm font-bold text-primary">{booking.bookingNumber}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium">#{booking.propertyId.slice(-3)}</p>
                              <p className="text-xs text-muted-foreground">Room #{booking.roomId.slice(-3)}, Bed #{booking.bedId.slice(-3)}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm">{formatDate(booking.checkIn)}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm">{booking.duration} months</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm font-semibold">{formatCurrency(booking.monthlyRent)}/mo</p>
                              <p className="text-xs text-muted-foreground">Deposit: {formatCurrency(booking.deposit)}</p>
                            </td>
                            <td className="px-4 py-3 w-32">
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">{formatCurrency(booking.paidAmount)}</span>
                                  <span className="font-semibold">{paidPct}%</span>
                                </div>
                                <Progress value={paidPct} className="h-1.5" indicatorClassName={paidPct === 100 ? 'bg-emerald-500' : paidPct > 50 ? 'bg-amber-500' : 'bg-rose-500'} />
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLORS[booking.status]}`}>
                                {booking.status}
                              </span>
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
                                  <DropdownMenuItem><CheckCircle className="h-4 w-4" /> Confirm</DropdownMenuItem>
                                  <DropdownMenuItem><CreditCard className="h-4 w-4" /> Record Payment</DropdownMenuItem>
                                  <DropdownMenuItem className="text-destructive"><XCircle className="h-4 w-4" /> Cancel</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                          </motion.tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
