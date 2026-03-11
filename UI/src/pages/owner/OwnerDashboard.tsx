import { motion } from 'framer-motion'
import { Building2, BedDouble, DollarSign, Star, TrendingUp, AlertCircle } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useProperties } from '@/hooks/useProperties'
import { useBookings } from '@/hooks/useBookings'
import { formatCurrency, formatDate } from '@/utils'

const REVENUE_DATA = [
  { month: 'Oct', revenue: 220000 }, { month: 'Nov', revenue: 280000 },
  { month: 'Dec', revenue: 310000 }, { month: 'Jan', revenue: 295000 },
  { month: 'Feb', revenue: 340000 }, { month: 'Mar', revenue: 385000 },
]

const OCCUPANCY_DATA = [
  { month: 'Oct', rate: 76 }, { month: 'Nov', rate: 82 },
  { month: 'Dec', rate: 88 }, { month: 'Jan', rate: 85 },
  { month: 'Feb', rate: 91 }, { month: 'Mar', rate: 89 },
]

export default function OwnerDashboard() {
  const { data: propsRes } = useProperties()
  const { data: bookingsRes } = useBookings()
  const properties = propsRes?.data || []
  const bookings = bookingsRes?.data || []

  const totalBeds = properties.reduce((s, p) => s + (p.totalBeds || 0), 0)
  const occupiedBeds = properties.reduce((s, p) => s + ((p.totalBeds || 0) - (p.availableBeds || 0)), 0)
  const monthlyRevenue = bookings.reduce((s, b) => s + b.monthlyRent, 0)
  const avgRating = properties.length ? (properties.reduce((s, p) => s + (p.rating || 0), 0) / properties.length).toFixed(1) : '0.0'

  const kpis = [
    { label: 'My Properties', value: properties.length, icon: Building2, color: 'from-brand-500 to-violet-500' },
    { label: 'Total Beds', value: `${occupiedBeds}/${totalBeds}`, icon: BedDouble, color: 'from-emerald-400 to-teal-500' },
    { label: 'Monthly Revenue', value: formatCurrency(monthlyRevenue), icon: DollarSign, color: 'from-amber-400 to-orange-500' },
    { label: 'Average Rating', value: `${avgRating} ★`, icon: Star, color: 'from-rose-400 to-pink-500' },
  ]

  const recentBookings = bookings.slice(0, 4)

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Owner Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Overview of your properties and bookings</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <div className={`bg-gradient-to-br ${kpi.color} rounded-2xl p-5 text-white`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-white/80">{kpi.label}</p>
                  <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                </div>
                <div className="bg-white/20 rounded-xl p-2"><kpi.icon className="h-5 w-5" /></div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Monthly Revenue</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="ownerRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} formatter={(v) => formatCurrency(v as number)} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#ownerRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Occupancy Rate (%)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={OCCUPANCY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} formatter={(v) => `${v}%`} />
                <Bar dataKey="rate" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Bookings + Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recent Bookings</CardTitle>
              <Button variant="ghost" size="sm">View all</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentBookings.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No bookings yet</p>
              ) : recentBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                  <div>
                    <p className="text-sm font-semibold">{b.bookingNumber}</p>
                    <p className="text-xs text-muted-foreground">Check-in: {formatDate(b.checkIn)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{formatCurrency(b.monthlyRent)}/mo</p>
                    <Badge variant={b.status === 'active' ? 'success' : b.status === 'confirmed' ? 'info' : 'warning'} className="text-[10px]">
                      {b.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-500" /> Alerts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { msg: '2 payments due this week', type: 'warning' },
              { msg: 'Maintenance request for Room 204', type: 'info' },
              { msg: '5 beds available in Koramangala PG', type: 'success' },
            ].map((a, i) => (
              <div key={i} className={`p-3 rounded-xl text-sm ${
                a.type === 'warning' ? 'bg-amber-50 text-amber-800 dark:bg-amber-900/20 dark:text-amber-200' :
                a.type === 'success' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200' :
                'bg-blue-50 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200'
              }`}>
                {a.msg}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
