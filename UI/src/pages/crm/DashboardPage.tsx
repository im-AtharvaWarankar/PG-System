import { motion } from 'framer-motion'
import {
  Users, TrendingUp, BookOpen, Building2, ArrowUpRight, ArrowDownRight,
  Calendar, MessageSquare, Zap, Star, MoreHorizontal, Clock, CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from 'recharts'
import { useAnalytics } from '@/hooks/useAnalytics'
import { useLeads } from '@/hooks/useLeads'
import { useVisits } from '@/hooks/useVisits'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { UserAvatar } from '@/components/ui/avatar'
import { formatCurrency, formatNumber, formatRelativeTime, STATUS_COLORS, SOURCE_ICONS } from '@/utils'
import { Link } from 'react-router-dom'

const CHART_COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#6366f1', '#ec4899']

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
}

interface KpiCardProps {
  label: string
  value: string
  change: number
  icon: React.ComponentType<{ className?: string }>
  color: string
  subtext?: string
}

function KpiCard({ label, value, change, icon: Icon, color, subtext }: KpiCardProps) {
  const isPositive = change >= 0
  return (
    <motion.div variants={itemVariants}>
      <Card className="relative overflow-hidden hover:shadow-md transition-all duration-300 group">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground font-medium">{label}</p>
              <p className="text-3xl font-bold tracking-tight">{value}</p>
              {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
            </div>
            <div className={`p-3 rounded-2xl ${color} bg-opacity-10 group-hover:scale-110 transition-transform`}>
              <Icon className={`h-5 w-5 ${color.replace('bg-', 'text-')}`} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 pt-4 border-t border-border">
            {isPositive ? (
              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" />
            )}
            <span className={`text-xs font-semibold ${isPositive ? 'text-emerald-600' : 'text-rose-500'}`}>
              {Math.abs(change)}%
            </span>
            <span className="text-xs text-muted-foreground">vs last month</span>
          </div>
          <div className={`absolute bottom-0 left-0 right-0 h-1 ${color} opacity-60 rounded-b-2xl`} />
        </CardContent>
      </Card>
    </motion.div>
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string; color?: string }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border border-border rounded-xl p-3 shadow-lg">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
            {p.name}: {typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue') ? formatCurrency(p.value) : p.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const { data: analyticsRes, isLoading: analyticsLoading } = useAnalytics()
  const { data: leadsRes } = useLeads()
  const { data: visitsRes } = useVisits()

  const analytics = analyticsRes?.data
  const recentLeads = leadsRes?.data?.slice(0, 5) || []
  const upcomingVisits = visitsRes?.data?.filter((v) => v.status === 'scheduled').slice(0, 4) || []

  const kpis = analytics
    ? [
        {
          label: 'Total Leads',
          value: formatNumber(analytics.leads.total),
          change: 12.4,
          icon: Users,
          color: 'bg-brand-500',
          subtext: `${analytics.leads.new} new this week`,
        },
        {
          label: 'Conversion Rate',
          value: `${analytics.leads.conversionRate}%`,
          change: 3.2,
          icon: TrendingUp,
          color: 'bg-emerald-500',
          subtext: `${analytics.leads.converted} converted`,
        },
        {
          label: 'Monthly Revenue',
          value: formatCurrency(analytics.bookings.revenue / 12),
          change: 8.7,
          icon: BookOpen,
          color: 'bg-violet-500',
          subtext: `${analytics.bookings.thisMonth} bookings`,
        },
        {
          label: 'Occupancy Rate',
          value: `${analytics.inventory.occupancyRate}%`,
          change: -1.2,
          icon: Building2,
          color: 'bg-amber-500',
          subtext: `${analytics.inventory.availableBeds} beds available`,
        },
      ]
    : []

  const sourceData = analytics
    ? Object.entries(analytics.leads.bySource).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
        value,
      }))
    : []

  const statusData = analytics
    ? Object.entries(analytics.leads.byStatus).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
        value,
      }))
    : []

  if (analyticsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 h-64 rounded-2xl bg-muted animate-pulse" />
          <div className="h-64 rounded-2xl bg-muted animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-6 space-y-6 max-w-[1600px] mx-auto"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Good morning! 👋</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Here's what's happening with Gharpayy today.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" className="hidden sm:flex gap-1.5 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live data
          </Badge>
          <Button variant="gradient" size="sm" asChild>
            <Link to="/leads">+ Add Lead</Link>
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Lead Trend */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Lead & Revenue Trend</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Last 8 days performance</p>
                </div>
                <Button variant="outline" size="sm">View Report</Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={analytics?.leads.trend || []} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="count" name="Leads" stroke="#0ea5e9" strokeWidth={2.5} fill="url(#colorLeads)" dot={{ fill: '#0ea5e9', strokeWidth: 0, r: 3 }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Lead Sources Pie */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader className="pb-4">
              <CardTitle>Lead Sources</CardTitle>
              <p className="text-sm text-muted-foreground">Traffic breakdown</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={sourceData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                    {sourceData.map((_, index) => (
                      <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {sourceData.slice(0, 4).map((source, i) => (
                  <div key={source.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i] }} />
                      <span className="text-muted-foreground">{source.name}</span>
                    </div>
                    <span className="font-semibold">{source.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Lead Status Funnel */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>Pipeline Status</CardTitle>
              <p className="text-sm text-muted-foreground">Lead funnel breakdown</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {statusData.map((status, i) => {
                const total = analytics?.leads.total || 1
                const pct = Math.round((status.value / total) * 100)
                return (
                  <div key={status.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{status.name}</span>
                      <span className="font-semibold">{status.value}</span>
                    </div>
                    <Progress value={pct} className="h-1.5" indicatorClassName={`bg-gradient-to-r`} style={{ '--tw-gradient-from': CHART_COLORS[i] } as React.CSSProperties} />
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Leads */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle>Recent Leads</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/leads">View all</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentLeads.map((lead) => (
                <div key={lead.id} className="flex items-center gap-3 group">
                  <UserAvatar name={lead.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{lead.name}</p>
                    <p className="text-xs text-muted-foreground">{SOURCE_ICONS[lead.source]} {lead.source}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[lead.status]}`}>
                    {lead.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Upcoming Visits */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle>Upcoming Visits</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/visits">View all</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingVisits.length === 0 ? (
                <div className="text-center py-6">
                  <Calendar className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No upcoming visits</p>
                </div>
              ) : (
                upcomingVisits.map((visit) => (
                  <div key={visit.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors">
                    <div className="h-8 w-8 rounded-lg bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
                      <Calendar className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">Visit #{visit.id.slice(-3)}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(visit.scheduledAt)}
                      </p>
                    </div>
                    <Badge variant="info" className="text-[10px]">{visit.status}</Badge>
                  </div>
                ))
              )}

              {/* Mini stats */}
              <div className="grid grid-cols-2 gap-3 pt-2 mt-2 border-t border-border">
                <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <div>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{analytics?.visits.completed}</p>
                    <p className="text-[10px] text-muted-foreground">Completed</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-900/20">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold">{analytics?.visits.total}</p>
                    <p className="text-[10px] text-muted-foreground">Total</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Inventory Overview */}
      {analytics && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Inventory Overview</CardTitle>
                  <p className="text-sm text-muted-foreground">Across all properties</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/inventory">Manage Inventory</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Properties', value: analytics.inventory.totalProperties, color: 'text-brand-600', bg: 'bg-brand-50 dark:bg-brand-900/20', icon: Building2 },
                  { label: 'Total Beds', value: analytics.inventory.totalBeds, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20', icon: Zap },
                  { label: 'Occupied', value: analytics.inventory.occupiedBeds, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: CheckCircle2 },
                  { label: 'Available', value: analytics.inventory.availableBeds, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', icon: Star },
                ].map((stat) => (
                  <div key={stat.label} className={`flex items-center gap-3 p-4 rounded-xl ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    <div>
                      <p className={`text-xl font-bold ${stat.color}`}>{formatNumber(stat.value)}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Occupancy</span>
                  <span className="font-bold text-foreground">{analytics.inventory.occupancyRate}%</span>
                </div>
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${analytics.inventory.occupancyRate}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  )
}
