import { useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, TrendingUp, Users, DollarSign, Target } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { useAnalytics, useLeadAnalytics } from '@/hooks/useAnalytics'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { formatCurrency, formatNumber } from '@/utils'

const PERIOD_OPTIONS = ['7d', '30d', '90d', '1y'] as const
type Period = typeof PERIOD_OPTIONS[number]

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#3b82f6', '#8b5cf6']

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('30d')
  const { data: analyticsRes, isLoading } = useAnalytics(period)
  const { data: leadAnalyticsRes } = useLeadAnalytics(period)
  const analytics = analyticsRes?.data
  const leadData = leadAnalyticsRes?.data

  if (isLoading) {
    return <div className="p-6 grid grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />)}</div>
  }

  const kpis = [
    { label: 'Total Leads', value: formatNumber(analytics?.totalLeads || 0), icon: Users, color: 'from-brand-500 to-violet-500', change: '+12%' },
    { label: 'Conversions', value: formatNumber(analytics?.conversions || 0), icon: Target, color: 'from-emerald-400 to-teal-500', change: '+8%' },
    { label: 'Revenue', value: formatCurrency(analytics?.revenue || 0), icon: DollarSign, color: 'from-amber-400 to-orange-500', change: '+23%' },
    { label: 'Active Bookings', value: formatNumber(analytics?.activeBookings || 0), icon: TrendingUp, color: 'from-rose-400 to-pink-500', change: '+5%' },
  ]

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Performance overview and insights</p>
        </div>
        <div className="flex gap-1 p-1 bg-muted rounded-xl">
          {PERIOD_OPTIONS.map((p) => (
            <Button
              key={p}
              variant={period === p ? 'default' : 'ghost'}
              size="sm"
              className="h-8 px-3"
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <div className={`bg-gradient-to-br ${kpi.color} rounded-2xl p-5 text-white`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-white/80">{kpi.label}</p>
                  <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                </div>
                <div className="bg-white/20 rounded-xl p-2">
                  <kpi.icon className="h-5 w-5" />
                </div>
              </div>
              <p className="text-xs text-white/70 mt-2">
                <span className="text-white font-semibold">{kpi.change}</span> vs last period
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="agents">Agents</TabsTrigger>
        </TabsList>

        {/* Overview tab */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Lead Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={analytics?.leadTrend || []}>
                    <defs>
                      <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                    <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#colorLeads)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Lead Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={analytics?.sourceBreakdown || []} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={2} dataKey="value">
                      {(analytics?.sourceBreakdown || []).map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                    <Legend iconType="circle" iconSize={10} formatter={(v) => <span className="text-xs">{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={analytics?.revenueTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} formatter={(v) => formatCurrency(v as number)} />
                    <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Inventory Utilization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-5 mt-2">
                  {[
                    { label: 'Total Beds', value: analytics?.inventoryStats.totalBeds || 0, color: 'bg-muted' },
                    { label: 'Occupied', value: analytics?.inventoryStats.occupiedBeds || 0, color: 'bg-brand-500' },
                    { label: 'Available', value: analytics?.inventoryStats.availableBeds || 0, color: 'bg-emerald-500' },
                    { label: 'Maintenance', value: analytics?.inventoryStats.maintenanceBeds || 0, color: 'bg-amber-500' },
                  ].map((item) => {
                    const total = analytics?.inventoryStats.totalBeds || 1
                    const pct = Math.round((item.value / total) * 100)
                    return (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{item.label}</span>
                          <span className="font-semibold">{item.value} <span className="text-muted-foreground font-normal text-xs">({pct}%)</span></span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Leads tab */}
        <TabsContent value="leads" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lead Pipeline Conversion</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={leadData?.pipelineData || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis type="category" dataKey="stage" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={90} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Revenue tab */}
        <TabsContent value="revenue" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Monthly Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={analytics?.revenueTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} formatter={(v) => formatCurrency(v as number)} />
                  <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Agents tab */}
        <TabsContent value="agents" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Agent Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      {['Agent', 'Leads Handled', 'Conversions', 'Conv. Rate', 'Revenue Generated', 'Avg Response'].map((h) => (
                        <th key={h} className="text-left text-xs font-semibold text-muted-foreground px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics?.agentPerformance || []).map((agent: any, i: number) => (
                      <tr key={i} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium">{agent.name}</td>
                        <td className="px-4 py-3 text-sm">{agent.leadsHandled || '-'}</td>
                        <td className="px-4 py-3 text-sm">{agent.conversions || '-'}</td>
                        <td className="px-4 py-3 text-sm">{agent.conversionRate ? `${agent.conversionRate}%` : '-'}</td>
                        <td className="px-4 py-3 text-sm">{agent.revenue ? formatCurrency(agent.revenue) : '-'}</td>
                        <td className="px-4 py-3 text-sm">{agent.avgResponseTime ? `${agent.avgResponseTime}h` : '-'}</td>
                      </tr>
                    ))}
                    {(analytics?.agentPerformance || []).length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">No agent data available</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
